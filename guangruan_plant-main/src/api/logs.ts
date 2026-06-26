import client from './client';
import type { ApiResult } from '../types';

export interface LoginLog {
  id: number;
  username: string;
  ip: string;
  loginType: string;
  status: number;
  message: string;
  userAgent: string;
  createTime: string;
}

export interface OperationLogItem {
  id: number;
  userId: number;
  username: string;
  userType: string;
  operation: string;
  method: string;
  url: string;
  params: string;
  ip: string;
  status: number;
  errorMsg: string;
  duration: number;
  createTime: string;
}

export interface PageResult<T> {
  records: T[];
  total: number;
  pages: number;
  current: number;
  size: number;
}

export const logApi = {
  getLoginLogs: (params?: { page?: number; size?: number; username?: string }) =>
    client.get<ApiResult<PageResult<LoginLog>>>('/logs/login', { params }),

  getOperationLogs: (params?: { page?: number; size?: number; username?: string; operation?: string }) =>
    client.get<ApiResult<PageResult<OperationLogItem>>>('/logs/operation', { params }),
};
