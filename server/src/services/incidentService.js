const Incident = require('../models/Incident');
const Service = require('../models/Service');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Allowed forward/backward moves. Resolved is terminal except for reopening to "investigating".
const TRANSITIONS = {
  open: ['investigating', 'identified', 'resolved'],
  investigating: ['open', 'identified', 'resolved'],
  identified: ['investigating', 'resolved'],
  resolved: ['investigating'],
};

const canTransition = (from, to) => from === to || TRANSITIONS[from].includes(to);

// Service status mirrors its worst open incident.
async function syncServiceStatus(serviceId) {
  const svc = await Service.findById(serviceId);
  if (!svc || svc.status === 'maintenance') return;
  const open = await Incident.find({ service: serviceId, status: { $ne: 'resolved' } }).select('severity').lean();
  let status = 'operational';
  if (open.some((i) => i.severity === 'SEV1')) status = 'outage';
  else if (open.length) status = 'degraded';
  if (svc.status !== status) {
    svc.status = status;
    await svc.save();
  }
}

const populateAll = (q) =>
  q.populate('service', 'name environment status').populate('assignee', 'name email').populate('createdBy', 'name email').populate('timeline.author', 'name');

// The list view omits the timeline, so it must not populate timeline authors.
const populateList = (q) =>
  q.populate('service', 'name environment status').populate('assignee', 'name email').populate('createdBy', 'name email');

async function list({ page, limit, status, severity, service, q, from, to }) {
  const filter = {};
  if (status) filter.status = status;
  if (severity) filter.severity = severity;
  if (service) filter.service = service;
  if (q) filter.title = new RegExp(escapeRegex(q), 'i');
  if (from || to) {
    filter.startedAt = {};
    if (from) filter.startedAt.$gte = from;
    if (to) filter.startedAt.$lte = to;
  }
  const [items, total] = await Promise.all([
    populateList(Incident.find(filter).select('-timeline').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit)).lean(),
    Incident.countDocuments(filter),
  ]);
  return { items, total, page, limit, pages: Math.ceil(total / limit) };
}

async function getById(id) {
  const inc = await populateAll(Incident.findById(id)).lean();
  if (!inc) throw AppError.notFound('Incident not found');
  return inc;
}

async function create(data, user) {
  if (!(await Service.exists({ _id: data.service }))) throw AppError.badRequest('Service does not exist');
  if (data.assignee && !(await User.exists({ _id: data.assignee }))) throw AppError.badRequest('Assignee does not exist');
  const inc = await Incident.create({
    ...data,
    createdBy: user._id,
    timeline: [{ message: 'Incident opened', statusChange: 'open', author: user._id }],
  });
  await syncServiceStatus(inc.service);
  return getById(inc._id);
}

async function update(id, data) {
  const inc = await Incident.findById(id);
  if (!inc) throw AppError.notFound('Incident not found');
  if (data.assignee && !(await User.exists({ _id: data.assignee }))) throw AppError.badRequest('Assignee does not exist');
  Object.assign(inc, data);
  await inc.save();
  await syncServiceStatus(inc.service);
  return getById(id);
}

async function applyStatus(inc, status, message, user) {
  if (!canTransition(inc.status, status)) {
    throw AppError.badRequest(`Cannot move incident from "${inc.status}" to "${status}"`);
  }
  const changed = status !== inc.status;
  inc.timeline.push({ message, statusChange: changed ? status : undefined, author: user._id });
  if (changed) {
    inc.status = status;
    inc.resolvedAt = status === 'resolved' ? new Date() : null;
  }
}

async function addUpdate(id, { message, status }, user) {
  const inc = await Incident.findById(id);
  if (!inc) throw AppError.notFound('Incident not found');
  if (inc.status === 'resolved' && !status) throw AppError.conflict('Incident is resolved; reopen it to add updates');
  await applyStatus(inc, status || inc.status, message, user);
  await inc.save();
  await syncServiceStatus(inc.service);
  return getById(id);
}

async function resolve(id, { message } = {}, user) {
  const inc = await Incident.findById(id);
  if (!inc) throw AppError.notFound('Incident not found');
  if (inc.status === 'resolved') throw AppError.conflict('Incident is already resolved');
  await applyStatus(inc, 'resolved', message || 'Incident resolved', user);
  await inc.save();
  await syncServiceStatus(inc.service);
  return getById(id);
}

module.exports = { list, getById, create, update, addUpdate, resolve, canTransition, syncServiceStatus };
