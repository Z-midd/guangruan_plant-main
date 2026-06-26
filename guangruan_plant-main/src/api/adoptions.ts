import client from './client';
import type { ApiResult, PageResult } from '../types';
import type { Adoption } from '../types';

export const adoptionApi = {
  list: (params: { page: number; pageSize: number; status?: string }) =>
    client.get<ApiResult<PageResult<Adoption>>>('/adoptions', { params }),

  getById: (id: number) =>
    client.get<ApiResult<Adoption>>(`/adoptions/${id}`),

  approve: (id: number) =>
    client.put<ApiResult<null>>(`/adoptions/${id}/approve`),

  reject: (id: number, rejectReason: string) =>
    client.put<ApiResult<null>>(`/adoptions/${id}/reject`, { rejectReason }),

  delete: (id: number) =>
    client.delete<ApiResult<null>>(`/adoptions/${id}`),
};
