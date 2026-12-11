import axios from 'axios';

export const api = axios.create({ baseURL: '/api/v1', withCredentials: true, timeout: 15000 });

// Normalise every failure to an Error with a readable message and field errors.
export function errorMessage(err) {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.code === 'ECONNABORTED') return 'Request timed out';
  if (err?.request && !err.response) return 'Cannot reach the server';
  return err?.message || 'Something went wrong';
}

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const url = err?.config?.url || '';
    if (err?.response?.status === 401 && !url.includes('/auth/')) onUnauthorized();
    err.userMessage = errorMessage(err);
    err.fieldErrors = err?.response?.data?.errors || [];
    return Promise.reject(err);
  }
);

export const unwrap = (p) => p.then((r) => r.data.data);
