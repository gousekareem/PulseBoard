const mongoose = require('mongoose');
const Incident = require('../../src/models/Incident');
const { startDb, stopDb, clearDb, signedInAgent } = require('../helpers');

beforeAll(startDb);
afterAll(stopDb);
beforeEach(clearDb);

const H = 3600000;

test('overview and uptime reflect real incident data', async () => {
  const { agent, user } = await signedInAgent();
  const svcA = (await agent.post('/api/v1/services').send({ name: 'Alpha' })).body.data;
  const svcB = (await agent.post('/api/v1/services').send({ name: 'Beta' })).body.data;
  const now = Date.now();
  const uid = new mongoose.Types.ObjectId(user.id);

  // A: one resolved incident of 2h (3h ago -> 1h ago); B: one open SEV1 started 1h ago.
  await Incident.create({ title: 'A old', service: svcA._id, severity: 'SEV3', status: 'resolved', createdBy: uid, startedAt: new Date(now - 3 * H), resolvedAt: new Date(now - 1 * H) });
  await Incident.create({ title: 'B open', service: svcB._id, severity: 'SEV1', createdBy: uid, startedAt: new Date(now - 1 * H) });

  const ov = (await agent.get('/api/v1/metrics/overview?days=7')).body.data;
  expect(ov.totals).toEqual({ services: 2, openIncidents: 1, resolvedInWindow: 1 });
  expect(ov.openBySeverity).toEqual({ SEV1: 1, SEV2: 0, SEV3: 0 });
  expect(ov.mttrMs).toBeGreaterThan(1.9 * H);
  expect(ov.mttrMs).toBeLessThan(2.1 * H);
  expect(ov.trend).toHaveLength(7);
  expect(ov.trend.reduce((a, d) => a + d.count, 0)).toBe(2);
  const rowA = ov.services.find((s) => s.name === 'Alpha');
  expect(rowA.uptimePercent).toBeLessThan(100);
  expect(rowA.uptimePercent).toBeGreaterThan(98.8);

  const up = (await agent.get(`/api/v1/metrics/services/${svcA._id}/uptime?days=1`)).body.data;
  expect(up.downtimeMs).toBeGreaterThan(1.9 * H);
  expect(up.uptimePercent).toBeGreaterThan(91);
  expect(up.uptimePercent).toBeLessThan(92.5);

  expect((await agent.get('/api/v1/metrics/overview?days=0')).status).toBe(400);
  expect((await agent.get('/api/v1/metrics/services/64b7f3c2a1b2c3d4e5f60718/uptime')).status).toBe(404);
});

test('health endpoint is public', async () => {
  const request = require('supertest');
  const { app } = require('../helpers');
  expect((await request(app).get('/api/v1/health')).body.data.status).toBe('ok');
});
