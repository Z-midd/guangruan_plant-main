import client from './client';
import type { ApiResult, PageResult } from '../types';
import type { Product } from '../types';

export const productApi = {
  list: (params: { page: number; pageSize: number; keyword?: string; status?: number }) =>
    client.get<ApiResult<PageResult<Product>>>('/products', { params }),

  getById: (id: number) =>
    client.get<ApiResult<Product>>(`/products/${id}`),

  create: (data: Product) =>
    client.post<ApiResult<null>>('/products', data),

  update: (id: number, data: Product) =>
    client.put<ApiResult<null>>(`/products/${id}`, data),

  delete: (id: number) =>
    client.delete<ApiResult<null>>(`/products/${id}`),

  toggleStatus: (id: number) =>
    client.put<ApiResult<null>>(`/products/${id}/status`),
};
