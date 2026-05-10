export interface ApiResult<T> {
  code: number;
  message: string;
  data: T;
}

export interface PageResult<T> {
  total: number;
  records: T[];
}

export interface DashboardStats {
  adoptionCount: number;
  userCount: number;
  pendingCount: number;
  activityCount: number;
}

export interface LoginResponse {
  token: string;
  message?: string;
}
