const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const app = require('../src/app');
const os = require('os');

let mongod;

// DB for integration tests, in order of preference:
//  1. TEST_MONGO_URI (local mongod, Docker, or Atlas). Tests always run in their own throwaway
//     database (pulseboard_test_<pid>), selected with the dbName option so URIs that already
//     contain a database name or query string (Atlas) work, and your real data is never touched.
//  2. mongodb-memory-server (downloads a mongod binary on first run)
async function startDb() {
  if (process.env.TEST_MONGO_URI) {
    // runtimeAdapters: { os } supplies the Node `os` module explicitly; it was needed to get the
    // MongoDB driver to connect inside Jest's sandboxed module environment on the author's machine.
    await mongoose.connect(process.env.TEST_MONGO_URI, {
      dbName: `pulseboard_test_${process.pid}`,
      runtimeAdapters: { os },
    });
  } else {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri(), { runtimeAdapters: { os } });
  }
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
}

async function stopDb() {
  if (process.env.TEST_MONGO_URI) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
}

async function clearDb() {
  await Promise.all(Object.values(mongoose.connection.collections).map((c) => c.deleteMany({})));
}

// Returns a supertest agent that keeps the session cookie.
async function signedInAgent(overrides = {}) {
  const agent = request.agent(app);
  const body = {
    name: 'Test User',
    email: `u${Math.random().toString(36).slice(2)}@test.io`,
    password: 'Passw0rdX',
    ...overrides,
  };
  const res = await agent.post('/api/v1/auth/register').send(body);
  return { agent, user: res.body.data, body };
}

module.exports = { app, startDb, stopDb, clearDb, signedInAgent };
