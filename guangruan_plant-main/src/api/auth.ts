import client from './client';
import type { ApiResult, LoginResponse } from '../types';
import type { Admin } from '../types';

export const authApi = {
  login: (username: string, password: string) =>
    client.post<ApiResult<LoginResponse>>('/auth/login', { username, password }),

  register: (username: string, password: string, name: string, phone: string) =>
    client.post<ApiResult<LoginResponse>>('/auth/register', { username, password, name, phone }),

  getInfo: () =>
    client.get<ApiResult<Admin>>('/auth/info'),

  updateProfile: (data: { name?: string; phone?: string; avatar?: string }) =>
    client.put<ApiResult<Admin>>('/auth/profile', data),

  changePassword: (oldPassword: string, newPassword: string) =>
    client.put<ApiResult<null>>('/auth/change-password', { oldPassword, newPassword }),
};
