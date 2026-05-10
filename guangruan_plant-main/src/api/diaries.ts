import client from './client';
import type { ApiResult, PageResult } from '../types';
import type { Diary } from '../types';

export const diaryApi = {
  list: (params: { page: number; pageSize: number; userId?: number; plantId?: number; keyword?: string }) =>
    client.get<ApiResult<PageResult<Diary>>>('/diaries', { params }),

  getById: (id: number) =>
    client.get<ApiResult<Diary>>(`/diaries/${id}`),

  delete: (id: number) =>
    client.delete<ApiResult<null>>(`/diaries/${id}`),
};
