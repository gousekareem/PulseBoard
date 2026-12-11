const { startDb, stopDb, clearDb, signedInAgent } = require('../helpers');

beforeAll(startDb);
afterAll(stopDb);
beforeEach(clearDb);

async function setup() {
  const ctx = await signedInAgent();
  const svc = (await ctx.agent.post('/api/v1/services').send({ name: 'Checkout' })).body.data;
  return { ...ctx, svc };
}

const open = (agent, svc, extra = {}) =>
  agent.post('/api/v1/incidents').send({
    title: 'Elevated errors',
    service: svc._id,
    severity: 'SEV2',
    ...extra,
  });

describe('incident lifecycle', () => {
  test('create sets timeline entry and degrades service; SEV1 -> outage', async () => {
    const { agent, svc } = await setup();
    const res = await open(agent, svc);

    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('open');
    expect(res.body.data.timeline).toHaveLength(1);
    expect((await agent.get(`/api/v1/services/${svc._id}`)).body.data.status).toBe('degraded');

    await open(agent, svc, { title: 'Total outage', severity: 'SEV1' });
    expect((await agent.get(`/api/v1/services/${svc._id}`)).body.data.status).toBe('outage');
  });

  test('timeline updates change status; resolve sets resolvedAt and restores service only when none remain', async () => {
    const { agent, svc } = await setup();
    const a = (await open(agent, svc)).body.data;
    const b = (await open(agent, svc, { title: 'Second' })).body.data;

    const upd = await agent.post(`/api/v1/incidents/${a._id}/updates`).send({
      message: 'Looking into it',
      status: 'investigating',
    });

    expect(upd.status).toBe(201);
    expect(upd.body.data.status).toBe('investigating');
    expect(upd.body.data.timeline).toHaveLength(2);

    const r1 = await agent.post(`/api/v1/incidents/${a._id}/resolve`).send({ message: 'Fixed' });

    expect(r1.body.data.status).toBe('resolved');
    expect(r1.body.data.resolvedAt).toBeTruthy();
    expect((await agent.get(`/api/v1/services/${svc._id}`)).body.data.status).toBe('degraded');

    await agent.post(`/api/v1/incidents/${b._id}/resolve`).send({});
    expect((await agent.get(`/api/v1/services/${svc._id}`)).body.data.status).toBe('operational');
  });

  test('invalid transitions and double-resolve are rejected; reopening works', async () => {
    const { agent, svc } = await setup();
    const inc = (await open(agent, svc)).body.data;

    await agent.post(`/api/v1/incidents/${inc._id}/updates`).send({
      message: 'Root cause found',
      status: 'identified',
    });

    const back = await agent.post(`/api/v1/incidents/${inc._id}/updates`).send({
      message: 'oops',
      status: 'open',
    });

    expect(back.status).toBe(400);

    await agent.post(`/api/v1/incidents/${inc._id}/resolve`).send({});
    expect((await agent.post(`/api/v1/incidents/${inc._id}/resolve`).send({})).status).toBe(409);
    expect((await agent.post(`/api/v1/incidents/${inc._id}/updates`).send({ message: 'late note' })).status).toBe(409);

    const reopened = await agent.post(`/api/v1/incidents/${inc._id}/updates`).send({
      message: 'Regressed',
      status: 'investigating',
    });

    expect(reopened.status).toBe(201);
    expect(reopened.body.data.resolvedAt).toBeNull();
  });

  test('service recovers from outage to degraded when SEV1 is resolved but SEV3 remains open', async () => {
    const { agent, svc } = await setup();

    const sev3 = await open(agent, svc, {
      title: 'Minor latency',
      severity: 'SEV3',
    });

    expect(sev3.status).toBe(201);
    expect((await agent.get(`/api/v1/services/${svc._id}`)).body.data.status).toBe('degraded');

    const sev1 = await open(agent, svc, {
      title: 'Critical outage',
      severity: 'SEV1',
    });

    expect(sev1.status).toBe(201);
    expect((await agent.get(`/api/v1/services/${svc._id}`)).body.data.status).toBe('outage');

    const resolved = await agent.post(`/api/v1/incidents/${sev1.body.data._id}/resolve`).send({
      message: 'Critical issue fixed',
    });

    expect(resolved.status).toBe(200);
    expect(resolved.body.data.status).toBe('resolved');
    expect((await agent.get(`/api/v1/services/${svc._id}`)).body.data.status).toBe('degraded');
  });

  test('validation and referential checks', async () => {
    const { agent, svc } = await setup();

    expect(
      (
        await agent.post('/api/v1/incidents').send({
          title: 'x',
          service: svc._id,
          severity: 'SEV2',
        })
      ).status
    ).toBe(400);

    expect(
      (
        await agent.post('/api/v1/incidents').send({
          title: 'Valid title',
          service: svc._id,
          severity: 'SEV9',
        })
      ).status
    ).toBe(400);

    expect(
      (
        await agent.post('/api/v1/incidents').send({
          title: 'Valid title',
          service: '64b7f3c2a1b2c3d4e5f60718',
          severity: 'SEV2',
        })
      ).status
    ).toBe(400);

    expect(
      (
        await agent.post('/api/v1/incidents').send({
          title: 'Valid title',
          service: svc._id,
          severity: 'SEV2',
          assignee: '64b7f3c2a1b2c3d4e5f60718',
        })
      ).status
    ).toBe(400);

    expect((await agent.get('/api/v1/incidents/64b7f3c2a1b2c3d4e5f60718')).status).toBe(404);
  });

  test('edit incident fields and assign a user', async () => {
    const { agent, svc, user } = await setup();
    const inc = (await open(agent, svc)).body.data;

    const res = await agent.patch(`/api/v1/incidents/${inc._id}`).send({
      severity: 'SEV1',
      assignee: user.id,
    });

    expect(res.body.data.severity).toBe('SEV1');
    expect(res.body.data.assignee.email).toBe(user.email);
  });

  test('list: filters, search, date range, pagination, sorted newest first', async () => {
    const { agent, svc } = await setup();

    await open(agent, svc, { title: 'Database latency', severity: 'SEV3' });
    await open(agent, svc, { title: 'Payment failures', severity: 'SEV1' });

    const third = (
      await open(agent, svc, {
        title: 'Login slow',
        severity: 'SEV2',
      })
    ).body.data;

    await agent.post(`/api/v1/incidents/${third._id}/resolve`).send({});

    const all = await agent.get('/api/v1/incidents');

    expect(all.body.data.total).toBe(3);
    expect(all.body.data.items[0].title).toBe('Login slow');
    expect(all.body.data.items[0].timeline).toBeUndefined();
    expect((await agent.get('/api/v1/incidents?status=resolved')).body.data.total).toBe(1);
    expect((await agent.get('/api/v1/incidents?severity=SEV1')).body.data.items[0].title).toBe('Payment failures');
    expect((await agent.get('/api/v1/incidents?q=latency')).body.data.total).toBe(1);
    expect((await agent.get(`/api/v1/incidents?service=${svc._id}&limit=2`)).body.data.items).toHaveLength(2);
    expect((await agent.get('/api/v1/incidents?from=2999-01-01')).body.data.total).toBe(0);
    expect((await agent.get('/api/v1/incidents?status=bogus')).status).toBe(400);
  });
});

describe('service status follows incident edits', () => {
  test('raising severity to SEV1 moves the service from degraded to outage', async () => {
    const { agent, svc } = await setup();
    const inc = (await open(agent, svc, { severity: 'SEV3' })).body.data;
    expect((await agent.get(`/api/v1/services/${svc._id}`)).body.data.status).toBe('degraded');
    await agent.patch(`/api/v1/incidents/${inc._id}`).send({ severity: 'SEV1' });
    expect((await agent.get(`/api/v1/services/${svc._id}`)).body.data.status).toBe('outage');
    await agent.patch(`/api/v1/incidents/${inc._id}`).send({ severity: 'SEV3' });
    expect((await agent.get(`/api/v1/services/${svc._id}`)).body.data.status).toBe('degraded');
  });
});
