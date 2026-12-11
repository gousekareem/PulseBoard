const express = require('express');
const mongoose = require('mongoose');
const v = require('../validators/schemas');
const validate = require('../middleware/validate');
const { requireAuth, requireRole } = require('../middleware/auth');
const auth = require('../controllers/authController');
const services = require('../controllers/serviceController');
const incidents = require('../controllers/incidentController');
const metrics = require('../controllers/metricsController');

const router = express.Router();
const id = validate(v.idParam, 'params');

// Liveness: the process is up. Readiness: the database connection is usable.
router.get('/health', (_req, res) => res.json({ success: true, data: { status: 'ok', uptime: process.uptime() } }));
router.get('/ready', (_req, res) =>
  mongoose.connection.readyState === 1
    ? res.json({ success: true, data: { status: 'ready' } })
    : res.status(503).json({ success: false, message: 'Database not connected', errors: [] })
);

router.post('/auth/register', validate(v.register), auth.register);
router.post('/auth/login', validate(v.login), auth.login);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', requireAuth, auth.me);
router.get('/users', requireAuth, auth.users);

router.use(requireAuth);

router.get('/services', validate(v.serviceQuery, 'query'), services.list);
router.post('/services', validate(v.serviceCreate), services.create);
router.get('/services/:id', id, services.get);
router.patch('/services/:id', id, validate(v.serviceUpdate), services.update);
router.delete('/services/:id', id, requireRole('admin'), services.remove);

router.get('/incidents', validate(v.incidentQuery, 'query'), incidents.list);
router.post('/incidents', validate(v.incidentCreate), incidents.create);
router.get('/incidents/:id', id, incidents.get);
router.patch('/incidents/:id', id, validate(v.incidentUpdate), incidents.update);
router.post('/incidents/:id/updates', id, validate(v.timelineUpdate), incidents.addUpdate);
router.post('/incidents/:id/resolve', id, validate(v.resolve), incidents.resolve);

router.get('/metrics/overview', validate(v.uptimeQuery, 'query'), metrics.overview);
router.get('/metrics/services/:id/uptime', id, validate(v.uptimeQuery, 'query'), metrics.uptime);

module.exports = router;
