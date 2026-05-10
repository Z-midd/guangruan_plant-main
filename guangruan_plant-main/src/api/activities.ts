import client from './client';
import type { ApiResult, PageResult } from '../types';
import type { Activity } from '../types';

export const activityApi = {
  list: (params: { page: number; pageSize: number; keyword?: string; status?: string }) =>
    client.get<ApiResult<PageResult<Activity>>>('/activities', { params }),

  getById: (id: number) =>
    client.get<ApiResult<Activity>>(`/activities/${id}`),

  create: (data: Activity) =>
    client.post<ApiResult<null>>('/activities', data),

  update: (id: number, data: Activity) =>
    client.put<ApiResult<null>>(`/activities/${id}`, data),

  delete: (id: number) =>
    client.delete<ApiResult<null>>(`/activities/${id}`),

  updateStatus: (id: number, status: string) =>
    client.put<ApiResult<null>>(`/activities/${id}/status`, { status }),
};
