// Runs without MongoDB: covers wiring, auth gate, validation, error shapes and security headers.
const request = require('supertest');
const app = require('../../src/app');
const v = require('../../src/validators/schemas');

describe('API without a database', () => {
  test('health is public and has security headers', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  test.each([
    ['get', '/api/v1/services'],
    ['post', '/api/v1/services'],
    ['get', '/api/v1/incidents'],
    ['post', '/api/v1/incidents'],
    ['get', '/api/v1/metrics/overview'],
    ['get', '/api/v1/auth/me'],
  ])('%s %s requires authentication', async (method, url) => {
    const res = await request(app)[method](url);
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ success: false, message: 'Authentication required', errors: [] });
  });

  test('register validation returns field-level errors before touching the DB', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({ name: 'A', email: 'bad', password: 'short' });
    expect(res.status).toBe(400);
    expect([...new Set(res.body.errors.map((e) => e.field))].sort()).toEqual(['email', 'name', 'password']);
  });

  test('operator injection payload is stripped and rejected', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: { $gt: '' }, password: 'x' });
    expect(res.status).toBe(400);
  });

  test('malformed JSON and unknown routes return JSON errors', async () => {
    const bad = await request(app).post('/api/v1/auth/login').set('Content-Type', 'application/json').send('{oops');
    expect(bad.status).toBe(400);
    expect(bad.body.success).toBe(false);
    expect((await request(app).get('/nope')).status).toBe(404);
    expect((await request(app).get('/api/v1/unknown')).status).toBe(401); // auth gate comes first
  });

  test('oversized body is rejected with 413', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'a@b.io', password: 'x'.repeat(80000) });
    expect(res.status).toBe(413);
  });

  test('API docs are served', async () => {
    expect((await request(app).get('/api/docs/')).status).toBe(200);
  });
});

describe('validator schemas', () => {
  test('incident create requires valid objectId and severity', () => {
    const ok = v.incidentCreate.safeParse({ title: 'Disk full', service: 'a'.repeat(24), severity: 'SEV1' });
    expect(ok.success).toBe(true);
    expect(v.incidentCreate.safeParse({ title: 'Disk full', service: 'xyz', severity: 'SEV1' }).success).toBe(false);
    expect(v.incidentCreate.safeParse({ title: 'Disk full', service: 'a'.repeat(24), severity: 'P0' }).success).toBe(
      false
    );
  });
  test('query coercion, defaults and caps', () => {
    expect(v.incidentQuery.parse({})).toMatchObject({ page: 1, limit: 10 });
    expect(v.incidentQuery.parse({ page: '3', limit: '50' })).toMatchObject({ page: 3, limit: 50 });
    expect(v.incidentQuery.safeParse({ limit: '51' }).success).toBe(false);
    expect(v.uptimeQuery.parse({})).toEqual({ days: 30 });
  });
  test('updates must contain at least one field', () => {
    expect(v.serviceUpdate.safeParse({}).success).toBe(false);
    expect(v.incidentUpdate.safeParse({ severity: 'SEV3' }).success).toBe(true);
  });
});

describe('environment config', () => {
  test('defaults to no proxy trust and non-secure cookies outside production', () => {
    const env = require('../../src/config/env');
    expect(env.trustProxy).toBe(0);
    expect(env.cookieSecure).toBe(false);
  });
});

describe('readiness and extra validation without a database', () => {
  test('/ready is 503 when MongoDB is not connected, /health stays 200', async () => {
    const ready = await request(app).get('/api/v1/ready');
    expect(ready.status).toBe(503);
    expect(ready.body).toEqual({ success: false, message: 'Database not connected', errors: [] });
    expect((await request(app).get('/api/v1/health')).status).toBe(200);
  });

  test('passwords longer than 72 characters are rejected (bcrypt ignores the rest)', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Long', email: 'l@x.io', password: `a1${'x'.repeat(71)}` });
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.field)).toContain('password');
  });
});
