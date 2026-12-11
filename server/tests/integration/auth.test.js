const request = require('supertest');
const { app, startDb, stopDb, clearDb, signedInAgent } = require('../helpers');

beforeAll(startDb);
afterAll(stopDb);
beforeEach(clearDb);

describe('auth', () => {
  test('first registered user is admin, second is member; password never returned', async () => {
    const a = await signedInAgent();
    const b = await signedInAgent();
    expect(a.user.role).toBe('admin');
    expect(b.user.role).toBe('member');
    expect(JSON.stringify(a.user)).not.toMatch(/passwordHash|Passw0rd/);
  });

  test('sets httpOnly cookie and /me works with it', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Ann', email: 'ann@x.io', password: 'Passw0rdX' });
    expect(res.status).toBe(201);
    expect(res.headers['set-cookie'][0]).toMatch(/HttpOnly/i);
    const me = await request(app).get('/api/v1/auth/me').set('Cookie', res.headers['set-cookie']);
    expect(me.body.data.email).toBe('ann@x.io');
  });

  test('session cookie lifetime matches the 7-day token lifetime', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Cy', email: 'cy@x.io', password: 'Passw0rdX' });
    const maxAge = Number(/Max-Age=(\d+)/i.exec(res.headers['set-cookie'][0])[1]);
    expect(maxAge).toBeGreaterThan(7 * 24 * 3600 - 60);
    expect(maxAge).toBeLessThanOrEqual(7 * 24 * 3600);
  });

  test('rejects weak password and bad email with field errors', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({ name: 'A', email: 'nope', password: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.map((e) => e.field)).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });

  test('duplicate email -> 409', async () => {
    await signedInAgent({ email: 'dup@x.io' });
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Dup', email: 'DUP@x.io', password: 'Passw0rdX' });
    expect(res.status).toBe(409);
  });

  test('login success, wrong password and unknown email give the same generic 401', async () => {
    await signedInAgent({ email: 'l@x.io' });
    const ok = await request(app).post('/api/v1/auth/login').send({ email: 'l@x.io', password: 'Passw0rdX' });
    expect(ok.status).toBe(200);
    const bad = await request(app).post('/api/v1/auth/login').send({ email: 'l@x.io', password: 'wrongpass1' });
    const ghost = await request(app).post('/api/v1/auth/login').send({ email: 'ghost@x.io', password: 'wrongpass1' });
    expect(bad.status).toBe(401);
    expect(ghost.status).toBe(401);
    expect(bad.body.message).toBe(ghost.body.message);
  });

  test('NoSQL operator injection in login is neutralised', async () => {
    await signedInAgent({ email: 'inj@x.io' });
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: { $gt: '' }, password: { $gt: '' } });
    expect(res.status).toBe(400);
  });

  test('protected routes need auth; logout clears cookie', async () => {
    expect((await request(app).get('/api/v1/services')).status).toBe(401);
    const { agent } = await signedInAgent();
    expect((await agent.get('/api/v1/services')).status).toBe(200);
    const out = await agent.post('/api/v1/auth/logout');
    expect(out.status).toBe(200);
    expect((await agent.get('/api/v1/auth/me')).status).toBe(401);
  });

  test('tampered token is rejected', async () => {
    const res = await request(app).get('/api/v1/auth/me').set('Cookie', 'pb_token=abc.def.ghi');
    expect(res.status).toBe(401);
  });

  test('unknown route gives JSON 404 and malformed JSON gives 400', async () => {
    expect((await request(app).get('/nope')).body.success).toBe(false);
    const bad = await request(app).post('/api/v1/auth/login').set('Content-Type', 'application/json').send('{bad');
    expect(bad.status).toBe(400);
  });
});
