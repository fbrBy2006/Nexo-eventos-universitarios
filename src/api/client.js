import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
});

export function getApiError(error, fallback = 'Ocurrió un error. Intenta nuevamente.') {
  return error?.response?.data?.message || error?.message || fallback;
}

export default api;
