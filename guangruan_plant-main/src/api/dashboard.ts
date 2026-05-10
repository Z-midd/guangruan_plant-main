import client from './client';
import type { ApiResult, DashboardStats } from '../types';

export const dashboardApi = {
  getStats: () =>
    client.get<ApiResult<DashboardStats>>('/admins/dashboard'),
};
