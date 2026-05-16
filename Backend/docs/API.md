# CIAP Backend — API reference (frontend)

For how the server is structured and how to run it, see [IMPLEMENTATION.md](./IMPLEMENTATION.md).

Base URL: **`http://<host>:<port>`** (default port from `PORT`, usually `5000`).

API prefix: **`/api/v1`**

Example: `GET http://localhost:5000/health` (no `/api/v1` prefix).

---

## Conventions

### Headers

| Header | When required | Value |
|--------|----------------|--------|
| `Content-Type` | On requests with a JSON body | `application/json` |
| `Authorization` | On protected routes | `Bearer <access_token>` |

### Response shape (all JSON)

**Success**

```json
{
  "success": true,
  "data": { },
  "message": "optional string"
}
```

**Error**

```json
{
  "success": false,
  "error": "ERROR_CODE",
  "message": "Human readable message",
  "statusCode": 400
}
```

### Roles

| Role | Typical user |
|------|----------------|
| `creator` | Influencer connecting platforms, viewing dashboards |
| `sme` | Brand/agency using discovery and campaigns |
| `admin` | Internal operations |

**Note:** Public registration only accepts `creator` or `sme`. Admin accounts are created via seed or ops (not self-registration).

### OAuth platforms (path segment `:platform`)

`youtube` · `instagram` · `tiktok` · `spotify` · `twitter` · `facebook`

---

## Health

| Method | Path | Auth |
|--------|------|------|
| GET | `/health` | No |

Returns `{ "success": true, "data": { "status": "ok" } }`.

---

## Authentication (`/api/v1/auth`)

| Method | Path | Auth | Body / notes |
|--------|------|------|----------------|
| POST | `/auth/register` | No | `{ "email", "password", "role": "creator" \| "sme" }` |
| POST | `/auth/login` | No | `{ "email", "password" }` → returns `accessToken`, `refreshToken`, `user` |
| POST | `/auth/refresh` | No | `{ "refreshToken" }` → new `accessToken`, `refreshToken` |
| POST | `/auth/logout` | Bearer | Blacklists access JTI, clears refresh session |
| GET | `/auth/me` | Bearer | Current user + connected platforms summary |
| PUT | `/auth/profile` | Bearer | `{ "displayName"?, "bio"?, "category"?, "location"? }` |
| PUT | `/auth/password` | Bearer | `{ "currentPassword", "newPassword" }` |
| POST | `/auth/forgot-password` | No | `{ "email" }` |
| POST | `/auth/reset-password` | No | `{ "token", "newPassword" }` |
| DELETE | `/auth/account` | Bearer | `{ "password" }` — permanent delete |

**Rate limits:** login (per IP), register (per IP) — see server `rateLimiter.js`.

---

## OAuth — connect social accounts (`/api/v1/oauth`)

All below except **`GET /oauth/:platform/callback`** require **Bearer** + role **`creator`**.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/oauth/platforms` | List connected platforms + metadata |
| GET | `/oauth/:platform` | **302 redirect** to provider (or mock URL in dev without YouTube keys) |
| GET | `/oauth/:platform/callback` | Provider redirect; query: `code`, `state` — returns JSON success when done |
| DELETE | `/oauth/:platform` | Disconnect platform |
| POST | `/oauth/:platform/refresh` | Refresh stored OAuth access token |
| GET | `/oauth/:platform/status` | Connection + token validity summary |

---

## Data ingestion (`/api/v1/ingest`)

**Bearer** + role **`creator`**.

| Method | Path | Notes |
|--------|------|--------|
| POST | `/ingest/all` | All connected platforms; **rate limited** (once / 30 min per user) |
| POST | `/ingest/:platform` | Single platform sync |
| GET | `/ingest/status` | Last sync hints per platform | 
| GET | `/ingest/logs` | Query: `limit`, `platform` |

---

## Creator dashboard (`/api/v1/dashboard`)

**Bearer** + **`creator`**.

| Method | Path | Query |
|--------|------|--------|
| GET | `/dashboard` | `period`: `7d` \| `30d` \| `90d` (default `30d`) — cached ~5 min |
| GET | `/dashboard/platforms` | Per-platform latest metrics |
| GET | `/dashboard/summary/:platformId` | One connected account |
| GET | `/dashboard/top-content` | `limit`, `metric`: `views` \| `engagement` |
| GET | `/dashboard/growth` | `period`, optional `platform` |
| GET | `/dashboard/engagement` | `period` |

---

## Content (`/api/v1/content`)

**Bearer** + **`creator`**.

| Method | Path | Query / body |
|--------|------|----------------|
| GET | `/content` | `page`, `limit`, `platform`, `type` |
| GET | `/content/:id` | Single item |
| GET | `/content/:id/sentiment` | Phase-2 style stub ratios |
| GET | `/content/best-times` | Heuristic posting windows |
| GET | `/content/by-type` | Aggregates by `content_type` |

---

## Analytics (`/api/v1/analytics`)

**Bearer** + **`creator`**.

| Method | Path | Query |
|--------|------|--------|
| GET | `/analytics/audience` | Merged audience snapshots |
| GET | `/analytics/audience/:platformId` | One platform |
| GET | `/analytics/trends` | `period` |
| GET | `/analytics/retention` | Stub / placeholder structure |
| GET | `/analytics/compare-periods` | `period1`, `period2` (`7d` style) |

---

## Platform metrics history (`/api/v1/metrics`)

**Bearer** + **`creator`**.

| Method | Path | Query |
|--------|------|--------|
| GET | `/metrics/:platformId` | `limit` (default 30) |
| GET | `/metrics/:platformId/latest` | Latest snapshot |

`platformId` is the UUID of as row in **`connected_platforms`** (returned from `/auth/me` or dashboard).

---

## Influence score (`/api/v1/score`)

| Method | Path | Auth |
|--------|------|------|
| GET | `/score/me` | Bearer **`creator`** |
| GET | `/score/history` | Bearer **`creator`** — query `limit` |
| POST | `/score/compute` | Bearer **`creator`** — **1 / hour** per user |
| POST | `/score/compute/:creatorId` | Bearer **`admin`** |
| GET | `/score/rank` | Bearer **`sme`** or **`admin`** — query: `niche`, `location`, `platform`, `minScore`, `maxScore`, `page`, `limit` |
| GET | `/score/breakdown/:creatorId` | Bearer **`sme`** or **`admin`** |

---

## Public creator profile (`/api/v1/profile`)

| Method | Path | Auth |
|--------|------|------|
| GET | `/profile/:creatorId` | No — only **`is_public: true`** creators |
| GET | `/profile/:creatorId/content` | No — query `limit` |
| PATCH | `/profile/visibility` | Bearer **`creator`** — `{ "isPublic": boolean }` |
| GET | `/profile/me/share-link` | Bearer **`creator`** — returns share URL |

---

## SME / agency (`/api/v1/sme`)

All routes: **Bearer** + role **`sme`**.

| Method | Path | Notes |
|--------|------|--------|
| GET | `/sme/forecast` | Query: `budget`,  `creatorIds` (comma-separated UUIDs) |
| GET | `/sme/recommendations` | Suggested creators |
| GET | `/sme/creators` | Same filter idea as `/score/rank` (marketplace list) |
| POST | `/sme/compare` | Body `{ "creatorIds": ["uuid", ...] }` — 2–3 IDs |
| GET | `/sme/creators/:creatorId` | Full public-style profile bundle |
| POST | `/sme/campaigns` | Create — body: `name`, `goal` (`brand_awareness` \| `engagement` \| `sales`), optional `budget`, `startDate`, `endDate` |
| GET | `/sme/campaigns` | Query `status` |
| GET | `/sme/campaigns/:id` | Detail + linked creators |
| PUT | `/sme/campaigns/:id` | Update; status transitions cannot go backwards (except toward `cancelled` where allowed) |
| DELETE | `/sme/campaigns/:id` | **Draft only** |
| POST | `/sme/campaigns/:id/creators` | Body: `creatorProfileId`, optional `status` |
| DELETE | `/sme/campaigns/:id/creators/:creatorId` | Remove creator |
| GET | `/sme/campaigns/:id/metrics` | Aggregated metrics + ROI hint |
| POST | `/sme/campaigns/:id/metrics` | Body: optional `totalClicks`, `totalConversions`, `estimatedRevenue` |

---

## Admin (`/api/v1/admin`)

All routes: **Bearer** + **`admin`**.

| Method | Path | Notes |
|--------|------|--------|
| GET | `/admin/users` | Query: `role`, `page`, `limit` |
| PUT | `/admin/users/:id/status` | Body `{ "isActive": boolean }` |
| POST | `/admin/ingest/trigger` | Kicks ingestion for creators with connections — **rate limited** |
| GET | `/admin/stats` | High-level counts |

---

## BigInt in JSON

Large integers (`views`, `followers`, etc.) may be returned as **strings** to avoid JSON precision issues. Parse on the client if you need arithmetic.

---

## CORS

Browser requests are allowed from **`CORS_ORIGIN`** (see `.env.example`). Align your frontend origin with that value.
