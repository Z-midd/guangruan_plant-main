import client from './client';
import type { ApiResult, PageResult } from '../types';
import type { Order } from '../types';

export const orderApi = {
  list: (params: { page: number; pageSize: number; status?: string; userId?: number }) =>
    client.get<ApiResult<PageResult<Order>>>('/orders', { params }),

  getById: (id: number) =>
    client.get<ApiResult<Order>>(`/orders/${id}`),

  process: (id: number) =>
    client.put<ApiResult<null>>(`/orders/${id}/process`),

  cancel: (id: number) =>
    client.put<ApiResult<null>>(`/orders/${id}/cancel`),
};
