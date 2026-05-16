/**
 * Set DATABASE_URL and RUN_INTEGRATION=1 to run against a real Postgres instance.
 */
const request = require('supertest');

const shouldRun = process.env.RUN_INTEGRATION === '1' && !!process.env.DATABASE_URL;

(shouldRun ? describe : describe.skip)('Auth API integration', () => {
  let app;

  beforeAll(async () => {
    const { connectPrisma, prisma } = require('../../src/config/db');
    await connectPrisma();
    await prisma.user.deleteMany({
      where: { email: 'integration_ciap@example.com' },
    });
    app = require('../../src/app');
  });

  afterAll(async () => {
    const { prisma, disconnectPrisma } = require('../../src/config/db');
    await prisma.user.deleteMany({
      where: { email: 'integration_ciap@example.com' },
    });
    await disconnectPrisma();
  });

  test('register and login', async () => {
    const reg = await request(app).post('/api/v1/auth/register').send({
      email: 'integration_ciap@example.com',
      password: 'password123',
      role: 'creator',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.success).toBe(true);

    const login = await request(app).post('/api/v1/auth/login').send({
      email: 'integration_ciap@example.com',
      password: 'password123',
    });
    expect(login.status).toBe(200);
    expect(login.body.data.accessToken).toBeDefined();

    const me = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${login.body.data.accessToken}`);
    expect(me.status).toBe(200);
    expect(me.body.data.email).toBe('integration_ciap@example.com');
  });
});
