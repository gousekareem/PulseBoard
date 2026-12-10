const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const app = require('../src/app');

let mongod;

// DB for integration tests, in order of preference:
//  1. TEST_MONGO_URI (e.g. a local mongod or docker container; a unique DB name is appended)
//  2. mongodb-memory-server (downloads a mongod binary on first run)
async function startDb() {
  if (process.env.TEST_MONGO_URI) {
    const base = process.env.TEST_MONGO_URI.replace(/\/$/, '');
    await mongoose.connect(`${base}/pulseboard_test_${process.pid}`);
  } else {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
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
  const body = { name: 'Test User', email: `u${Math.random().toString(36).slice(2)}@test.io`, password: 'Passw0rdX', ...overrides };
  const res = await agent.post('/api/v1/auth/register').send(body);
  return { agent, user: res.body.data, body };
}

module.exports = { app, startDb, stopDb, clearDb, signedInAgent };
