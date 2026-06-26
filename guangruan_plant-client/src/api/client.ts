import axios from 'axios';
import i18n from '../i18n';

const client = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

client.interceptors.request.use((config) => {
  // Inject Accept-Language header from i18n
  config.headers['Accept-Language'] = i18n.language || 'zh-CN';

  // 管理端接口优先使用 adminToken
  const isAdminApi = config.url?.startsWith('/auth') ||
    config.url?.startsWith('/admins') ||
    config.url?.startsWith('/users') ||
    config.url?.startsWith('/adoptions') ||
    config.url?.startsWith('/orders') ||
    config.url?.startsWith('/diaries') ||
    config.url?.startsWith('/upload') ||
    (config.url?.startsWith('/plants') && config.method !== 'get') ||
    (config.url?.startsWith('/articles') && config.method !== 'get') ||
    (config.url?.startsWith('/activities') && config.method !== 'get') ||
    (config.url?.startsWith('/products') && config.method !== 'get');

  const token = isAdminApi
    ? (localStorage.getItem('adminToken') || localStorage.getItem('token'))
    : localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      // 如果是管理端请求失败，清除 adminToken
      const url = error.config?.url || '';
      if (url.startsWith('/auth') || url.startsWith('/admins')) {
        localStorage.removeItem('adminToken');
      } else {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    return Promise.reject(error);
  }
);

export default client;
