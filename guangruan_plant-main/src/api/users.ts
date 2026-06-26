import client from './client';
import type { ApiResult, PageResult } from '../types';
import type { User } from '../types';

export const userApi = {
  list: (params: { page: number; pageSize: number; keyword?: string; role?: string; status?: number }) =>
    client.get<ApiResult<PageResult<User>>>('/users', { params }),

  getById: (id: number) =>
    client.get<ApiResult<User>>(`/users/${id}`),

  create: (data: User) =>
    client.post<ApiResult<null>>('/users', data),

  update: (id: number, data: Partial<User>) =>
    client.put<ApiResult<null>>(`/users/${id}`, data),

  delete: (id: number) =>
    client.delete<ApiResult<null>>(`/users/${id}`),

  toggleStatus: (id: number) =>
    client.put<ApiResult<null>>(`/users/${id}/status`),

  adjustPoints: (id: number, points: number) =>
    client.put<ApiResult<null>>(`/users/${id}/points`, { points }),

  resetPassword: (id: number, newPassword: string) =>
    client.put<ApiResult<null>>(`/users/${id}/reset-password`, { newPassword }),
};
