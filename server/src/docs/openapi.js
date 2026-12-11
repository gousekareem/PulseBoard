const json = (schema) => ({ content: { 'application/json': { schema } } });
const ok = { description: 'OK' };
const secured = [{ cookieAuth: [] }];

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'PulseBoard API',
    version: '1.0.0',
    description: 'Service health and incident tracking. Auth uses an httpOnly cookie (pb_token) set by /auth/login.',
  },
  servers: [{ url: '/api/v1' }],
  components: { securitySchemes: { cookieAuth: { type: 'apiKey', in: 'cookie', name: 'pb_token' } } },
  paths: {
    '/health': { get: { summary: 'Liveness check', responses: { 200: ok } } },
    '/ready': {
      get: { summary: 'Readiness check (503 when MongoDB is not connected)', responses: { 200: ok, 503: ok } },
    },
    '/auth/register': {
      post: {
        summary: 'Register (first user becomes admin)',
        requestBody: json({
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: { type: 'string' },
            email: { type: 'string' },
            password: { type: 'string', minLength: 8 },
          },
        }),
        responses: { 201: ok, 400: ok, 409: ok },
      },
    },
    '/auth/login': {
      post: {
        summary: 'Login',
        requestBody: json({
          type: 'object',
          required: ['email', 'password'],
          properties: { email: { type: 'string' }, password: { type: 'string' } },
        }),
        responses: { 200: ok, 401: ok },
      },
    },
    '/auth/logout': { post: { summary: 'Logout', responses: { 200: ok } } },
    '/auth/me': { get: { summary: 'Current user', security: secured, responses: { 200: ok, 401: ok } } },
    '/users': { get: { summary: 'List users (for assignee pickers)', security: secured, responses: { 200: ok } } },
    '/services': {
      get: {
        summary: 'List services (page, limit, status, environment, q)',
        security: secured,
        responses: { 200: ok },
      },
      post: { summary: 'Create service', security: secured, responses: { 201: ok, 400: ok, 409: ok } },
    },
    '/services/{id}': {
      get: { summary: 'Get service', security: secured, responses: { 200: ok, 404: ok } },
      patch: { summary: 'Update service (owner or admin)', security: secured, responses: { 200: ok, 403: ok } },
      delete: {
        summary: 'Delete service (admin, no open incidents)',
        security: secured,
        responses: { 200: ok, 403: ok, 409: ok },
      },
    },
    '/incidents': {
      get: {
        summary: 'List incidents (page, limit, status, severity, service, q, from, to)',
        security: secured,
        responses: { 200: ok },
      },
      post: { summary: 'Open incident', security: secured, responses: { 201: ok, 400: ok } },
    },
    '/incidents/{id}': {
      get: { summary: 'Get incident with timeline', security: secured, responses: { 200: ok, 404: ok } },
      patch: { summary: 'Edit title/description/severity/assignee', security: secured, responses: { 200: ok } },
    },
    '/incidents/{id}/updates': {
      post: {
        summary: 'Add timeline update, optionally changing status',
        security: secured,
        responses: { 201: ok, 400: ok },
      },
    },
    '/incidents/{id}/resolve': {
      post: { summary: 'Resolve incident', security: secured, responses: { 200: ok, 409: ok } },
    },
    '/metrics/overview': {
      get: { summary: 'Dashboard metrics (days=1..365)', security: secured, responses: { 200: ok } },
    },
    '/metrics/services/{id}/uptime': {
      get: { summary: 'Uptime % for a service (days)', security: secured, responses: { 200: ok } },
    },
  },
};
