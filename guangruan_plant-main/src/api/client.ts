import axios from 'axios';
import { storage } from '../utils/storage';

const client = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

client.interceptors.request.use((config) => {
  const token = storage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  const lang = localStorage.getItem('i18n_lang') || 'zh-CN';
  config.headers['Accept-Language'] = lang === 'en-US' ? 'en-US' : 'zh-CN';
  return config;
});

client.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      storage.removeToken();
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

export default client;
