const inc = require('../services/incidentService');

exports.list = async (req, res) => res.json({ success: true, data: await inc.list(req.valid.query) });
exports.get = async (req, res) => res.json({ success: true, data: await inc.getById(req.valid.params.id) });
exports.create = async (req, res) =>
  res.status(201).json({ success: true, data: await inc.create(req.valid.body, req.user) });
exports.update = async (req, res) =>
  res.json({ success: true, data: await inc.update(req.valid.params.id, req.valid.body) });
exports.addUpdate = async (req, res) =>
  res.status(201).json({ success: true, data: await inc.addUpdate(req.valid.params.id, req.valid.body, req.user) });
exports.resolve = async (req, res) =>
  res.json({ success: true, data: await inc.resolve(req.valid.params.id, req.valid.body, req.user) });
