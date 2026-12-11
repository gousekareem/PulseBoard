const Incident = require('../models/Incident');
const Service = require('../models/Service');
const AppError = require('../utils/AppError');

const DAY = 86400000;

// Sum of incident downtime overlapping [windowStart, windowEnd], merged so overlaps are not double counted.
function computeDowntimeMs(incidents, windowStart, windowEnd) {
  const spans = incidents
    .map((i) => [
      Math.max(new Date(i.startedAt).getTime(), windowStart.getTime()),
      Math.min(new Date(i.resolvedAt || windowEnd).getTime(), windowEnd.getTime()),
    ])
    .filter(([s, e]) => e > s)
    .sort((a, b) => a[0] - b[0]);
  let total = 0;
  let curS = null;
  let curE = null;
  for (const [s, e] of spans) {
    if (curE === null || s > curE) {
      if (curE !== null) total += curE - curS;
      curS = s;
      curE = e;
    } else if (e > curE) curE = e;
  }
  if (curE !== null) total += curE - curS;
  return total;
}

// A service only "existed" since createdAt, so a young service is judged over its own lifetime, not the full window.
function windowStartFor(service, days, now) {
  const full = now.getTime() - days * DAY;
  const created = service.createdAt ? new Date(service.createdAt).getTime() : full;
  return new Date(Math.max(full, created));
}

function uptimePercent(downtimeMs, windowMs) {
  if (windowMs <= 0) return 100;
  return Math.round((1 - Math.min(downtimeMs, windowMs) / windowMs) * 10000) / 100;
}

function computeMttrMs(resolved) {
  if (!resolved.length) return null;
  const sum = resolved.reduce((a, i) => a + (new Date(i.resolvedAt) - new Date(i.startedAt)), 0);
  return Math.round(sum / resolved.length);
}

async function serviceUptime(serviceId, days = 30, now = new Date()) {
  const svc = await Service.findById(serviceId).lean();
  if (!svc) throw AppError.notFound('Service not found');
  const windowStart = windowStartFor(svc, days, now);
  const incidents = await Incident.find({
    service: serviceId,
    startedAt: { $lte: now },
    $or: [{ resolvedAt: null }, { resolvedAt: { $gte: windowStart } }],
  })
    .select('startedAt resolvedAt')
    .lean();
  const downtimeMs = computeDowntimeMs(incidents, windowStart, now);
  return {
    service: svc._id,
    days,
    downtimeMs,
    uptimePercent: uptimePercent(downtimeMs, now - windowStart),
    incidents: incidents.length,
  };
}

async function overview(days = 30, now = new Date()) {
  const windowStart = new Date(now.getTime() - days * DAY);
  const [services, bySeverity, trend, resolved, openCount, windowIncidents] = await Promise.all([
    Service.find().sort({ name: 1 }).lean(),
    Incident.aggregate([
      { $match: { status: { $ne: 'resolved' } } },
      { $group: { _id: '$severity', count: { $sum: 1 } } },
    ]),
    Incident.aggregate([
      { $match: { startedAt: { $gte: windowStart } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$startedAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Incident.find({ status: 'resolved', resolvedAt: { $gte: windowStart } })
      .select('startedAt resolvedAt')
      .lean(),
    Incident.countDocuments({ status: { $ne: 'resolved' } }),
    Incident.find({ startedAt: { $lte: now }, $or: [{ resolvedAt: null }, { resolvedAt: { $gte: windowStart } }] })
      .select('service startedAt resolvedAt')
      .lean(),
  ]);

  const byService = new Map();
  windowIncidents.forEach((i) => {
    const k = i.service.toString();
    if (!byService.has(k)) byService.set(k, []);
    byService.get(k).push(i);
  });

  const statusCounts = { operational: 0, degraded: 0, outage: 0, maintenance: 0 };
  const serviceRows = services.map((s) => {
    statusCounts[s.status] += 1;
    const svcStart = windowStartFor(s, days, now);
    const dt = computeDowntimeMs(byService.get(s._id.toString()) || [], svcStart, now);
    return {
      id: s._id,
      name: s.name,
      environment: s.environment,
      status: s.status,
      uptimePercent: uptimePercent(dt, now - svcStart),
    };
  });

  // Fill missing days so the chart has a continuous x-axis.
  const trendMap = new Map(trend.map((t) => [t._id, t.count]));
  const trendFilled = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * DAY).toISOString().slice(0, 10);
    trendFilled.push({ date: d, count: trendMap.get(d) || 0 });
  }

  return {
    days,
    totals: { services: services.length, openIncidents: openCount, resolvedInWindow: resolved.length },
    statusCounts,
    openBySeverity: { SEV1: 0, SEV2: 0, SEV3: 0, ...Object.fromEntries(bySeverity.map((b) => [b._id, b.count])) },
    mttrMs: computeMttrMs(resolved),
    trend: trendFilled,
    services: serviceRows,
  };
}

module.exports = { overview, serviceUptime, computeDowntimeMs, uptimePercent, computeMttrMs, windowStartFor };
