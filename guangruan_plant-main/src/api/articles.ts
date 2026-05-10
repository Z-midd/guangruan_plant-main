import client from './client';
import type { ApiResult, PageResult } from '../types';
import type { Article } from '../types';

export const articleApi = {
  list: (params: { page: number; pageSize: number; keyword?: string; category?: string; status?: number }) =>
    client.get<ApiResult<PageResult<Article>>>('/articles', { params }),

  getById: (id: number) =>
    client.get<ApiResult<Article>>(`/articles/${id}`),

  create: (data: Article) =>
    client.post<ApiResult<null>>('/articles', data),

  update: (id: number, data: Article) =>
    client.put<ApiResult<null>>(`/articles/${id}`, data),

  delete: (id: number) =>
    client.delete<ApiResult<null>>(`/articles/${id}`),

  toggleStatus: (id: number) =>
    client.put<ApiResult<null>>(`/articles/${id}/status`),
};
