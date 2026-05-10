import client from './client';
import type { ApiResult, PageResult } from '../types';
import type { Plant } from '../types';

export const plantApi = {
  list: (params: { page: number; pageSize: number; keyword?: string; category?: string; status?: number }) =>
    client.get<ApiResult<PageResult<Plant>>>('/plants', { params }),

  getById: (id: number) =>
    client.get<ApiResult<Plant>>(`/plants/${id}`),

  create: (data: Plant) =>
    client.post<ApiResult<null>>('/plants', data),

  update: (id: number, data: Plant) =>
    client.put<ApiResult<null>>(`/plants/${id}`, data),

  delete: (id: number) =>
    client.delete<ApiResult<null>>(`/plants/${id}`),

  toggleStatus: (id: number) =>
    client.put<ApiResult<null>>(`/plants/${id}/status`),
};
