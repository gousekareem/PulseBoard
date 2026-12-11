const svc = require('../services/serviceService');

exports.list = async (req, res) => res.json({ success: true, data: await svc.list(req.valid.query) });
exports.get = async (req, res) => res.json({ success: true, data: await svc.getById(req.valid.params.id) });
exports.create = async (req, res) =>
  res.status(201).json({ success: true, data: await svc.create(req.valid.body, req.user) });
exports.update = async (req, res) =>
  res.json({ success: true, data: await svc.update(req.valid.params.id, req.valid.body, req.user) });
exports.remove = async (req, res) => {
  await svc.remove(req.valid.params.id);
  res.json({ success: true, data: null });
};
