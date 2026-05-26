import axios from 'axios';

/**
 * Axios instance for the EstateIQ API. Reads the JWT from localStorage on every
 * request, sets `Authorization: Bearer <token>`, and surfaces a friendly error
 * message on `err.userMessage` for UI display.
 */
const api = axios.create({
  baseURL: '/api/v1',
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('estateiq_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const detail = err?.response?.data?.detail;
    let msg = err?.message || 'Network error';
    if (typeof detail === 'string') msg = detail;
    else if (Array.isArray(detail) && detail.length) {
      msg = detail
        .map((d) => `${(d.loc || []).slice(-1)[0] || 'field'}: ${d.msg}`)
        .join(', ');
    } else if (detail) {
      msg = JSON.stringify(detail);
    }
    err.userMessage = msg;
    return Promise.reject(err);
  },
);

// ----- Auth -----
export const apiSignup = (data) => api.post('/auth/signup', data).then((r) => r.data);
export const apiLogin = (data) => api.post('/auth/login', data).then((r) => r.data);
export const apiMe = () => api.get('/auth/me').then((r) => r.data);

// ----- Predict -----
export const apiPredict = (payload) => api.post('/predict', payload).then((r) => r.data);
export const apiLocations = () => api.get('/predict/locations').then((r) => r.data);
export const apiHistory = (limit = 25) =>
  api.get('/predict/history', { params: { limit } }).then((r) => r.data);

// ----- Insights -----
export const apiInsightsSummary = () => api.get('/insights/summary').then((r) => r.data);
export const apiInsightsByLocation = (top = 12) =>
  api.get('/insights/by-location', { params: { top_n: top } }).then((r) => r.data);
export const apiInsightsByBhk = () => api.get('/insights/by-bhk').then((r) => r.data);
export const apiInsightsTrend = (months = 12) =>
  api.get('/insights/trend', { params: { months } }).then((r) => r.data);
export const apiInsightsBestInvestments = (limit = 5) =>
  api.get('/insights/best-investments', { params: { limit } }).then((r) => r.data);

export const apiHealth = () => axios.get('/health').then((r) => r.data);

export default api;
