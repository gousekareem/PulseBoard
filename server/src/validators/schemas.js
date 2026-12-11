const { z } = require('zod');
const { SERVICE_STATUSES, ENVIRONMENTS } = require('../models/Service');
const { SEVERITIES, INCIDENT_STATUSES } = require('../models/Incident');

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');

const register = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters')
    .regex(/[A-Za-z]/, 'Password needs a letter')
    .regex(/\d/, 'Password needs a digit'),
});

const login = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

const serviceCreate = z.object({
  name: z.string().trim().min(2).max(80),
  environment: z.enum(ENVIRONMENTS).optional(),
  description: z.string().trim().max(500).optional(),
  // Service health is derived from open incidents; the API only lets you toggle maintenance.
  status: z.enum(['operational', 'maintenance']).optional(),
});

const serviceUpdate = serviceCreate.partial().refine((o) => Object.keys(o).length > 0, {
  message: 'Provide at least one field to update',
});

const incidentCreate = z.object({
  title: z.string().trim().min(3).max(140),
  description: z.string().trim().max(2000).optional(),
  service: objectId,
  severity: z.enum(SEVERITIES),
  assignee: objectId.nullable().optional(),
});

const incidentUpdate = z
  .object({
    title: z.string().trim().min(3).max(140),
    description: z.string().trim().max(2000),
    severity: z.enum(SEVERITIES),
    assignee: objectId.nullable(),
  })
  .partial()
  .refine((o) => Object.keys(o).length > 0, { message: 'Provide at least one field to update' });

const timelineUpdate = z.object({
  message: z.string().trim().min(1).max(1000),
  status: z.enum(INCIDENT_STATUSES).optional(),
});

const resolve = z.object({ message: z.string().trim().max(1000).optional() });

const pagination = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
};

const incidentQuery = z.object({
  ...pagination,
  status: z.enum(INCIDENT_STATUSES).optional(),
  severity: z.enum(SEVERITIES).optional(),
  service: objectId.optional(),
  q: z.string().trim().max(100).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});

const serviceQuery = z.object({
  ...pagination,
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.enum(SERVICE_STATUSES).optional(),
  environment: z.enum(ENVIRONMENTS).optional(),
  q: z.string().trim().max(100).optional(),
});

const uptimeQuery = z.object({ days: z.coerce.number().int().min(1).max(365).default(30) });
const idParam = z.object({ id: objectId });

module.exports = {
  register,
  login,
  serviceCreate,
  serviceUpdate,
  incidentCreate,
  incidentUpdate,
  timelineUpdate,
  resolve,
  incidentQuery,
  serviceQuery,
  uptimeQuery,
  idParam,
};
