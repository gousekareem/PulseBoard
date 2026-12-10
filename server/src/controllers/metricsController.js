const metrics = require('../services/metricsService');

exports.overview = async (req, res) => res.json({ success: true, data: await metrics.overview(req.valid.query.days) });
exports.uptime = async (req, res) =>
  res.json({ success: true, data: await metrics.serviceUptime(req.valid.params.id, req.valid.query.days) });
