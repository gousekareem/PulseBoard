const Service = require('../models/Service');
const Incident = require('../models/Incident');
const AppError = require('../utils/AppError');
const { syncServiceStatus } = require('./incidentService');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function list({ page, limit, status, environment, q }) {
  const filter = {};
  if (status) filter.status = status;
  if (environment) filter.environment = environment;
  if (q) filter.name = new RegExp(escapeRegex(q), 'i');
  const [items, total] = await Promise.all([
    Service.find(filter)
      .populate('owner', 'name email')
      .sort({ name: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Service.countDocuments(filter),
  ]);
  return { items, total, page, limit, pages: Math.ceil(total / limit) };
}

async function getById(id) {
  const svc = await Service.findById(id).populate('owner', 'name email').lean();
  if (!svc) throw AppError.notFound('Service not found');
  return svc;
}

async function create(data, user) {
  return Service.create({ ...data, owner: user._id });
}

async function update(id, data, user) {
  const svc = await Service.findById(id);
  if (!svc) throw AppError.notFound('Service not found');
  if (user.role !== 'admin' && svc.owner.toString() !== user._id.toString()) {
    throw AppError.forbidden('Only the owner or an admin can edit this service');
  }
  Object.assign(svc, data);
  await svc.save();
  // Re-derive health from open incidents (a no-op while the service is in maintenance).
  await syncServiceStatus(svc._id);
  return Service.findById(id).lean();
}

async function remove(id) {
  const svc = await Service.findById(id);
  if (!svc) throw AppError.notFound('Service not found');
  if (await Incident.exists({ service: id, status: { $ne: 'resolved' } })) {
    throw AppError.conflict('Resolve open incidents before deleting this service');
  }
  await Incident.deleteMany({ service: id });
  await svc.deleteOne();
}

module.exports = { list, getById, create, update, remove };
