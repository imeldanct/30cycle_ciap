# CIAP Backend — Implementation guide (for developers)

This document explains how the generated codebase is structured, how requests flow through it, and how to run and verify it locally. It complements the master product spec (`CIAP_Backend_Master_Plan.docx`) and the [API reference for frontend](./API.md).

---

## 1. Is the project “ready”?

**Ready for local development and integration** once you provide:

1. **PostgreSQL** — version **15+** recommended (Prisma `provider = "postgresql"` in [`prisma/schema.prisma`](../prisma/schema.prisma)).
2. **Environment variables** — copy [`.env.example`](../.env.example) to `.env` and fill at least:
   - `DATABASE_URL`
   - `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` (long random strings)
   - `TOKEN_ENCRYPTION_KEY` — **exactly 64 hex characters** (32 bytes) for AES-256 token encryption at rest
3. **Migrations applied** — `npx prisma migrate deploy` (or `npm run migrate` in dev).

**Optional but recommended**

- **Redis** (`REDIS_URL`) — sessions/refresh pairing, JWT blacklist on logout, rate limits, short-lived caches for dashboard/score. If Redis is down, the API **still starts**; cache and some auth features degrade gracefully.

**Optional for real YouTube OAuth + ingestion**

- `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, `YOUTUBE_REDIRECT_URI` — without these, YouTube uses the same **stub/mock** path as other platforms for development.

**Not “production complete” without your own checklist**

- TLS termination, secrets manager, monitoring, backups, and hardening are outside this MVP scope.

---

## 2. Which database?

| Item | Value |
|------|--------|
| Engine | **PostgreSQL** |
| Access | **Prisma ORM** (`@prisma/client`) |
| Config | `DATABASE_URL` in `.env` (connection string) |

There is **no** SQLite or MySQL configuration in this repo—only PostgreSQL.

---

## 3. How to verify the database and app

### 3.1 Quick connectivity

```bash
# From project root, with .env loaded (or inline):
export DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DBNAME"
npx prisma db execute --stdin <<< "SELECT 1"
```

If that runs without error, Prisma can reach Postgres.

### 3.2 Apply schema (migrations)

```bash
npx prisma migrate deploy
```

Creates/updates tables under [`prisma/migrations/`](../prisma/migrations/).

### 3.3 Inspect data visually

```bash
npx prisma studio
```

Opens a browser UI on all tables (`users`, `connected_platforms`, etc.).

### 3.4 Seed demo users (optional)

```bash
npm run db:seed
```

Creates sample creators, SMEs, and an admin (see [`prisma/seed.js`](../prisma/seed.js); default password documented in seed output).

### 3.5 Run API and hit health

```bash
npm run dev
curl -s http://localhost:5000/health
```

Expect: `{"success":true,"data":{"status":"ok"}}` (port may differ if `PORT` is set).

### 3.6 Verify auth + DB round-trip

```bash
curl -s -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","role":"creator"}'
```

Then login with the same credentials and call `GET /api/v1/auth/me` with the `Authorization: Bearer …` header (see [API.md](./API.md)).

---

## 4. High-level architecture

```mermaid
flowchart LR
  subgraph clients [Clients]
    FE[Frontend React]
  end
  subgraph api [CIAP API]
    APP[Express app.js]
    MW[Middleware: auth rateLimit errors]
    MOD[Modules: auth oauth ingest dashboard ...]
  end
  subgraph data [Data]
    PG[(PostgreSQL)]
    RD[(Redis optional)]
  end
  FE --> APP
  APP --> MW
  MW --> MOD
  MOD --> PG
  MOD --> RD
```

- **Single HTTP app** — [`src/app.js`](../src/app.js) mounts versioned routes under `/api/v1`.
- **Business logic** lives in **services** (`*.service.js`); HTTP adapters in **controllers**; input rules in **validators** where used.
- **External social APIs** are only called from **ingestion** and **OAuth** helpers (YouTube via `googleapis`; other platforms often mocked in dev).

---

## 5. Process and file layout

### 5.1 Boot sequence

1. [`src/server.js`](../src/server.js) — patches `BigInt.prototype.toJSON` (so JSON responses serialize big integers safely), loads `dotenv`, validates env, connects Prisma, connects Redis (non-fatal on failure), registers **cron** jobs, listens on `PORT`.

2. [`src/app.js`](../src/app.js) — middleware + route mounting; no DB connection here.

3. [`src/config/env.js`](../src/config/env.js) — `assertEnv()` enforces required secrets at startup.

### 5.2 Folder map (mental model for juniors)

| Path | Responsibility |
|------|----------------|
| [`src/config/`](../src/config/) | Prisma singleton, Redis client, env |
| [`src/middleware/`](../src/middleware/) | JWT verification, RBAC, rate limits, global error handler |
| [`src/modules/<name>/`](../src/modules/) | One domain: `*.routes.js` → `*.controller.js` → `*.service.js` (+ validators if present) |
| [`src/jobs/`](../src/jobs/) | `node-cron` schedules; calls ingestion / scoring services |
| [`src/utils/`](../src/utils/) | Shared: JWT, encryption, API response helpers, logger |
| [`prisma/`](../prisma/) | `schema.prisma`, migrations, seed |

### 5.3 Auth flow (simplified)

```mermaid
sequenceDiagram
  participant C as Client
  participant A as Auth routes
  participant S as auth.service
  participant P as PostgreSQL
  participant R as Redis
  C->>A: POST /auth/login
  A->>S: login()
  S->>P: verify user password_hash
  S->>R: store refresh jti + session mapping
  S-->>C: access JWT + refresh JWT
  C->>A: API call + Bearer access
  A->>R: check blacklist jti
  A->>S: business logic
```

- **Access token** — short-lived; includes `jti` for logout blacklist.
- **Refresh token** — stored in Redis keyed by `refresh:<jti>` and `session:<userId>` for logout cleanup.

### 5.4 Ingestion flow (simplified)

1. Creator triggers `POST /ingest/:platform` or cron runs [`src/jobs/ingestAll.job.js`](../src/jobs/ingestAll.job.js).
2. [`ingestion.service.js`](../src/modules/ingestion/ingestion.service.js) loads `connected_platforms`, **decrypts** OAuth access token, calls platform connector (YouTube real vs mock).
3. Normalized rows **upsert** `content_items`, **insert** `platform_metrics` + `audience_snapshots`, append `ingestion_logs`.
4. **Redis** keys matching `dashboard:<userId>:*` and `score:<userId>` are deleted to invalidate cache.

### 5.5 Scoring flow

- [`scoreService.js`](../src/modules/ml-scoring/scoreService.js) reads latest `platform_metrics`, derives audience proxy from `content_items`, applies [`normalizers.js`](../src/modules/ml-scoring/normalizers.js), writes a new `influence_scores` row.
- Cron in [`src/jobs/scoreAll.job.js`](../src/jobs/scoreAll.job.js) recomputes for creators with metrics (timezone `Africa/Lagos` for the 02:00 job in [`scheduler.js`](../src/jobs/scheduler.js)).

---

## 6. RBAC (where enforced)

| Area | Middleware |
|------|------------|
| Creator-only routes | `requireRole('creator')` on dashboard, content, analytics, metrics, ingest, most OAuth writes |
| SME module | Router-level `requireRole('sme')` in [`sme.routes.js`](../src/modules/sme/sme.routes.js) |
| Admin module | `requireRole('admin')` in [`admin.routes.js`](../src/modules/admin/admin.routes.js) |
| Mixed | e.g. `/score/rank` allows `sme` **or** `admin` |

Always extend RBAC at the **router** first, then keep service assumptions documented.

---

## 7. Testing

| Command | What it does |
|---------|----------------|
| `npm test` | Jest: unit tests (e.g. scoring normalizers). Integration tests are **skipped** unless `RUN_INTEGRATION=1` and `DATABASE_URL` are set. |
| [`tests/setup.js`](../tests/setup.js) | Forces test secrets and `DISABLE_CRON=1` during tests. |

---

## 8. Common tasks for juniors

| Task | Where to start |
|------|----------------|
| New authenticated endpoint | Add route in the right `*.routes.js`, controller method, service function; reuse `verifyToken` / `requireRole` |
| New DB column | Edit `prisma/schema.prisma`, run `npx prisma migrate dev --name describe_change`, fix any TypeScript/JS usages (this repo is JS) |
| New platform connector | Add under `src/modules/ingestion/connectors/`, branch in `ingestion.service.js` |
| Change OAuth behaviour | `src/modules/oauth/oauth.service.js` + `platforms/` |
| Tune rate limits | `src/middleware/rateLimiter.js` |

---

## 9. Related files

- [API.md](./API.md) — endpoint list for frontend
- [`.env.example`](../.env.example) — required environment variables
- [Postman starter](./postman/CIAP_API_minimal.postman_collection.json) — minimal collection

If something in code disagrees with this document, **trust the code** and update this file in the same PR.
