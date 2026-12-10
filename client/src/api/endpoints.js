import { api, unwrap } from './client';

export const authApi = {
  me: () => unwrap(api.get('/auth/me')),
  login: (b) => unwrap(api.post('/auth/login', b)),
  register: (b) => unwrap(api.post('/auth/register', b)),
  logout: () => unwrap(api.post('/auth/logout')),
  users: () => unwrap(api.get('/users')),
};
export const servicesApi = {
  list: (params) => unwrap(api.get('/services', { params })),
  get: (id) => unwrap(api.get(`/services/${id}`)),
  create: (b) => unwrap(api.post('/services', b)),
  update: (id, b) => unwrap(api.patch(`/services/${id}`, b)),
  remove: (id) => unwrap(api.delete(`/services/${id}`)),
};
export const incidentsApi = {
  list: (params) => unwrap(api.get('/incidents', { params })),
  get: (id) => unwrap(api.get(`/incidents/${id}`)),
  create: (b) => unwrap(api.post('/incidents', b)),
  update: (id, b) => unwrap(api.patch(`/incidents/${id}`, b)),
  addUpdate: (id, b) => unwrap(api.post(`/incidents/${id}/updates`, b)),
  resolve: (id, b) => unwrap(api.post(`/incidents/${id}/resolve`, b)),
};
export const metricsApi = {
  overview: (days = 30) => unwrap(api.get('/metrics/overview', { params: { days } })),
};
