import axios from 'axios';
import { API_BASE } from './config';

function getStoredClientToken(): string | null {
  const stored = localStorage.getItem('client-auth');
  if (!stored) return null;

  try {
    const parsed = JSON.parse(stored);
    return parsed?.state?.token ?? null;
  } catch {
    return null;
  }
}

export const clientAxiosClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

clientAxiosClient.interceptors.request.use((config) => {
  const token = getStoredClientToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

clientAxiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('client-auth');
      window.location.href = '/client';
    }
    return Promise.reject(error);
  }
);
