const { startDb, stopDb, clearDb, signedInAgent } = require('../helpers');

beforeAll(startDb);
afterAll(stopDb);
beforeEach(clearDb);

describe('services', () => {
  test('create, read, update, list with filters and pagination', async () => {
    const { agent } = await signedInAgent();
    const created = await agent.post('/api/v1/services').send({ name: 'Billing API', environment: 'production' });
    expect(created.status).toBe(201);
    expect(created.body.data.status).toBe('operational');
    const id = created.body.data._id;

    await agent.post('/api/v1/services').send({ name: 'Auth', environment: 'staging' });
    await agent.post('/api/v1/services').send({ name: 'Search', environment: 'production' });

    const list = await agent.get('/api/v1/services?limit=2&page=1');
    expect(list.body.data.items).toHaveLength(2);
    expect(list.body.data.total).toBe(3);
    expect(list.body.data.pages).toBe(2);

    const filtered = await agent.get('/api/v1/services?environment=staging');
    expect(filtered.body.data.items.map((s) => s.name)).toEqual(['Auth']);
    const search = await agent.get('/api/v1/services?q=bill');
    expect(search.body.data.items).toHaveLength(1);

    const upd = await agent.patch(`/api/v1/services/${id}`).send({ description: 'Payments' });
    expect(upd.body.data.description).toBe('Payments');
    expect((await agent.get(`/api/v1/services/${id}`)).body.data.owner.name).toBe('Test User');
  });

  test('validation: bad payloads, bad ids, limit cap, regex-special search is safe', async () => {
    const { agent } = await signedInAgent();
    expect((await agent.post('/api/v1/services').send({ name: 'x' })).status).toBe(400);
    expect((await agent.post('/api/v1/services').send({ name: 'Good', environment: 'mars' })).status).toBe(400);
    expect((await agent.get('/api/v1/services/not-an-id')).status).toBe(400);
    expect((await agent.get('/api/v1/services/64b7f3c2a1b2c3d4e5f60718')).status).toBe(404);
    expect((await agent.get('/api/v1/services?limit=500')).status).toBe(400);
    expect((await agent.get('/api/v1/services?q=(((')).status).toBe(200);
    expect((await agent.patch('/api/v1/services/64b7f3c2a1b2c3d4e5f60718').send({})).status).toBe(400);
  });

  test('duplicate name+environment -> 409, same name in other env is fine', async () => {
    const { agent } = await signedInAgent();
    await agent.post('/api/v1/services').send({ name: 'API', environment: 'production' });
    expect((await agent.post('/api/v1/services').send({ name: 'API', environment: 'production' })).status).toBe(409);
    expect((await agent.post('/api/v1/services').send({ name: 'API', environment: 'staging' })).status).toBe(201);
  });

  test('permissions: non-owner member cannot edit; only admin can delete', async () => {
    const admin = await signedInAgent();
    const member = await signedInAgent();
    const svc = (await admin.agent.post('/api/v1/services').send({ name: 'Core' })).body.data;
    expect((await member.agent.patch(`/api/v1/services/${svc._id}`).send({ description: 'x' })).status).toBe(403);
    expect((await member.agent.delete(`/api/v1/services/${svc._id}`)).status).toBe(403);
    expect((await admin.agent.delete(`/api/v1/services/${svc._id}`)).status).toBe(200);
    expect((await admin.agent.get(`/api/v1/services/${svc._id}`)).status).toBe(404);
  });

  test('cannot delete a service with open incidents', async () => {
    const { agent } = await signedInAgent();
    const svc = (await agent.post('/api/v1/services').send({ name: 'Core' })).body.data;
    const inc = (await agent.post('/api/v1/incidents').send({ title: 'Down', service: svc._id, severity: 'SEV2' })).body
      .data;
    expect((await agent.delete(`/api/v1/services/${svc._id}`)).status).toBe(409);
    await agent.post(`/api/v1/incidents/${inc._id}/resolve`).send({});
    expect((await agent.delete(`/api/v1/services/${svc._id}`)).status).toBe(200);
  });
  test('status is derived: API accepts only operational/maintenance, maintenance survives incidents, leaving it re-syncs', async () => {
    const { agent } = await signedInAgent();
    const svc = (await agent.post('/api/v1/services').send({ name: 'Core' })).body.data;
    expect((await agent.patch(`/api/v1/services/${svc._id}`).send({ status: 'outage' })).status).toBe(400);

    const maint = await agent.patch(`/api/v1/services/${svc._id}`).send({ status: 'maintenance' });
    expect(maint.status).toBe(200);
    expect(maint.body.data.status).toBe('maintenance');

    await agent.post('/api/v1/incidents').send({ title: 'Disk pressure', service: svc._id, severity: 'SEV2' });
    expect((await agent.get(`/api/v1/services/${svc._id}`)).body.data.status).toBe('maintenance');

    const back = await agent.patch(`/api/v1/services/${svc._id}`).send({ status: 'operational' });
    expect(back.body.data.status).toBe('degraded'); // open incident wins once maintenance ends
  });

  test('deleting a service also removes its resolved incident history', async () => {
    const { agent } = await signedInAgent();
    const svc = (await agent.post('/api/v1/services').send({ name: 'Temp' })).body.data;
    const inc = (await agent.post('/api/v1/incidents').send({ title: 'Blip', service: svc._id, severity: 'SEV3' })).body
      .data;
    await agent.post(`/api/v1/incidents/${inc._id}/resolve`).send({});
    expect((await agent.delete(`/api/v1/services/${svc._id}`)).status).toBe(200);
    expect((await agent.get(`/api/v1/incidents/${inc._id}`)).status).toBe(404);
  });
});
