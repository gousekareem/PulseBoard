// Populates a dev database with a demo admin, services and incidents.
// Usage: npm run seed   (login: admin@pulseboard.dev / Admin1234)
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const User = require('../models/User');
const Service = require('../models/Service');
const Incident = require('../models/Incident');

const H = 3600000;
const ago = (h) => new Date(Date.now() - h * H);

(async () => {
  // The seed wipes users, services and incidents, so never allow it against a production environment.
  if (process.env.NODE_ENV === 'production') {
    console.error('Refusing to seed: NODE_ENV=production. The seed script deletes existing data.');
    process.exit(1);
  }
  await connectDB();
  await Promise.all([User.deleteMany({}), Service.deleteMany({}), Incident.deleteMany({})]);

  const admin = await User.create({
    name: 'Demo Admin',
    email: 'admin@pulseboard.dev',
    role: 'admin',
    passwordHash: await bcrypt.hash('Admin1234', 12),
  });
  const member = await User.create({
    name: 'Demo Member',
    email: 'member@pulseboard.dev',
    role: 'member',
    passwordHash: await bcrypt.hash('Member1234', 12),
  });

  const [api, db, web, search] = await Service.create([
    { name: 'Public API', environment: 'production', description: 'REST gateway', owner: admin._id },
    { name: 'Postgres Primary', environment: 'production', description: 'Main database', owner: admin._id },
    { name: 'Web App', environment: 'production', owner: member._id },
    { name: 'Search', environment: 'staging', owner: member._id },
  ]);

  const mk = (service, title, severity, startH, resolveH, by) => ({
    title,
    service: service._id,
    severity,
    createdBy: by._id,
    startedAt: ago(startH),
    status: resolveH === null ? 'investigating' : 'resolved',
    resolvedAt: resolveH === null ? null : ago(resolveH),
    timeline: [
      { message: 'Incident opened', statusChange: 'open', author: by._id, at: ago(startH) },
      ...(resolveH === null
        ? [
            {
              message: 'Investigating elevated error rates',
              statusChange: 'investigating',
              author: by._id,
              at: ago(startH - 0.5),
            },
          ]
        : [{ message: 'Incident resolved', statusChange: 'resolved', author: by._id, at: ago(resolveH) }]),
    ],
  });

  await Incident.create([
    mk(api, 'Elevated 5xx on /v1/orders', 'SEV2', 2, null, admin),
    mk(db, 'Replication lag above threshold', 'SEV3', 30, 28, member),
    mk(web, 'Checkout page failing to load', 'SEV1', 80, 77, admin),
    mk(api, 'Slow responses from auth endpoint', 'SEV3', 200, 196, member),
    mk(search, 'Index rebuild stuck', 'SEV3', 400, 390, admin),
  ]);
  const { syncServiceStatus } = require('../services/incidentService');
  await Promise.all([api, db, web, search].map((s) => syncServiceStatus(s._id)));

  console.log('Seeded. Login: admin@pulseboard.dev / Admin1234');
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
