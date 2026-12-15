import axios from 'axios';
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',},
});
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('mixora_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;}
  return config;
});
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const currentToken = localStorage.getItem('mixora_token');
      if (currentToken && !error.config?.url?.includes('/auth/login')) {
        localStorage.removeItem('mixora_token');
        window.dispatchEvent(new Event('mixora:unauthorized'));}}
    return Promise.reject(error);}
);

export default api;
