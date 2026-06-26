import client from './client';

// ============== 文件上传 ==============
export const uploadApi = {
  upload: (file: File, dir: string = 'general') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('dir', dir);
    return client.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// ============== 用户认证 ==============
export const authApi = {
  login: (username: string, password: string) =>
    client.post('/client/auth/login', { username, password }),
  register: (data: { studentNo: string; name: string; password: string; email?: string; phone?: string; role?: string }) =>
    client.post('/client/auth/register', data),
};

// ============== 管理员认证 ==============
export const adminAuthApi = {
  login: (username: string, password: string) =>
    client.post('/auth/login', { username, password }),
  register: (data: { username: string; password: string; name?: string; phone?: string }) =>
    client.post('/auth/register', data),
  getInfo: () => client.get('/auth/info'),
  updateProfile: (data: { name?: string; phone?: string; avatar?: string }) =>
    client.put('/auth/profile', data),
  changePassword: (oldPassword: string, newPassword: string) =>
    client.put('/auth/change-password', { oldPassword, newPassword }),
};

// ============== 个人中心 ==============
export const profileApi = {
  get: () => client.get('/client/profile'),
  update: (data: any) => client.put('/client/profile', data),
  getStats: () => client.get('/client/stats'),
};

// ============== 绿植 ==============
export const plantApi = {
  list: (params?: { page?: number; pageSize?: number; keyword?: string; category?: string; status?: number }) =>
    client.get('/plants', { params: { page: 1, pageSize: 100, status: 1, ...params } }),
  getById: (id: number | string) =>
    client.get(`/plants/${id}`),
};

// ============== 领养申请 ==============
export const adoptionApi = {
  myList: (params?: { page?: number; pageSize?: number }) =>
    client.get('/client/adoptions/my', { params: { page: 1, pageSize: 20, ...params } }),
  apply: (plantId: number | string, reason: string) =>
    client.post('/client/adoptions', { plantId, reason }),
};

// ============== 文章 ==============
export const articleApi = {
  list: (params?: { page?: number; pageSize?: number; keyword?: string; category?: string; status?: number }) =>
    client.get('/articles', { params: { page: 1, pageSize: 50, status: 1, ...params } }),
  getById: (id: number | string) =>
    client.get(`/articles/${id}`),
};

// ============== 活动 ==============
export const activityApi = {
  list: (params?: { page?: number; pageSize?: number; keyword?: string; status?: string }) =>
    client.get('/activities', { params: { page: 1, pageSize: 50, ...params } }),
  getById: (id: number | string) =>
    client.get(`/activities/${id}`),
  enroll: (id: number | string) =>
    client.post(`/client/activities/${id}/enroll`),
  checkEnrolled: (id: number | string) =>
    client.get(`/client/activities/${id}/enrolled`),
  myList: (params?: { page?: number; pageSize?: number }) =>
    client.get('/client/activities/my', { params: { page: 1, pageSize: 20, ...params } }),
  cancelEnroll: (id: number | string) =>
    client.delete(`/client/activities/${id}/cancel`),
};

// ============== 积分商品 ==============
export const productApi = {
  list: (params?: { page?: number; pageSize?: number; keyword?: string; status?: number }) =>
    client.get('/products', { params: { page: 1, pageSize: 50, status: 1, ...params } }),
};

// ============== 兑换订单 ==============
export const orderApi = {
  myList: (params?: { page?: number; pageSize?: number }) =>
    client.get('/client/orders/my', { params: { page: 1, pageSize: 20, ...params } }),
  create: (productId: number | string) =>
    client.post('/client/orders', { productId }),
  cancel: (id: number | string) =>
    client.put(`/client/orders/${id}/cancel`),
};

// ============== 日记 ==============
export const diaryApi = {
  myList: (params?: { page?: number; pageSize?: number }) =>
    client.get('/client/diaries/my', { params: { page: 1, pageSize: 20, ...params } }),
  create: (data: { plantId: number; plantName: string; adoptionId?: number; content: string; images?: string; diaryDate: string }) =>
    client.post('/client/diaries', data),
};

// ============== 管理端 - 仪表盘 ==============
export const adminDashboardApi = {
  getStats: () => client.get('/admins/dashboard'),
};

// ============== 管理端 - 绿植管理 ==============
export const adminPlantApi = {
  list: (params?: { page?: number; pageSize?: number; keyword?: string; category?: string; status?: number }) =>
    client.get('/plants', { params: { page: 1, pageSize: 100, ...params } }),
  create: (data: any) => client.post('/plants', data),
  update: (id: number, data: any) => client.put(`/plants/${id}`, data),
  delete: (id: number) => client.delete(`/plants/${id}`),
  toggleStatus: (id: number) => client.put(`/plants/${id}/status`),
};

// ============== 管理端 - 文章管理 ==============
export const adminArticleApi = {
  list: (params?: { page?: number; pageSize?: number; keyword?: string; category?: string; status?: number }) =>
    client.get('/articles', { params: { page: 1, pageSize: 100, ...params } }),
  create: (data: any) => client.post('/articles', data),
  update: (id: number, data: any) => client.put(`/articles/${id}`, data),
  delete: (id: number) => client.delete(`/articles/${id}`),
  toggleStatus: (id: number) => client.put(`/articles/${id}/status`),
};

// ============== 管理端 - 领养管理 ==============
export const adminAdoptionApi = {
  list: (params?: { page?: number; pageSize?: number; status?: string }) =>
    client.get('/adoptions', { params: { page: 1, pageSize: 100, ...params } }),
  approve: (id: number) => client.put(`/adoptions/${id}/approve`),
  reject: (id: number, rejectReason: string) => client.put(`/adoptions/${id}/reject`, { rejectReason }),
};

// ============== 管理端 - 活动管理 ==============
export const adminActivityApi = {
  list: (params?: { page?: number; pageSize?: number; keyword?: string; status?: string }) =>
    client.get('/activities', { params: { page: 1, pageSize: 100, ...params } }),
  create: (data: any) => client.post('/activities', data),
  update: (id: number, data: any) => client.put(`/activities/${id}`, data),
  delete: (id: number) => client.delete(`/activities/${id}`),
  updateStatus: (id: number, status: string) => client.put(`/activities/${id}/status`, { status }),
};

// ============== 管理端 - 用户管理 ==============
export const adminUserApi = {
  list: (params?: { page?: number; pageSize?: number; keyword?: string; status?: number }) =>
    client.get('/users', { params: { page: 1, pageSize: 100, ...params } }),
  create: (data: any) => client.post('/users', data),
  update: (id: number, data: any) => client.put(`/users/${id}`, data),
  delete: (id: number) => client.delete(`/users/${id}`),
  toggleStatus: (id: number) => client.put(`/users/${id}/status`),
  adjustPoints: (id: number, points: number) => client.put(`/users/${id}/points`, { points }),
};

// ============== 管理端 - 商品管理 ==============
export const adminProductApi = {
  list: (params?: { page?: number; pageSize?: number; keyword?: string; status?: number }) =>
    client.get('/products', { params: { page: 1, pageSize: 100, ...params } }),
  create: (data: any) => client.post('/products', data),
  update: (id: number, data: any) => client.put(`/products/${id}`, data),
  delete: (id: number) => client.delete(`/products/${id}`),
  toggleStatus: (id: number) => client.put(`/products/${id}/status`),
};

// ============== 管理端 - 订单管理 ==============
export const adminOrderApi = {
  list: (params?: { page?: number; pageSize?: number; status?: string }) =>
    client.get('/orders', { params: { page: 1, pageSize: 100, ...params } }),
  process: (id: number) => client.put(`/orders/${id}/process`),
  cancel: (id: number) => client.put(`/orders/${id}/cancel`),
};

// ============== 管理端 - 日记管理 ==============
export const adminDiaryApi = {
  list: (params?: { page?: number; pageSize?: number; keyword?: string; userId?: number; plantId?: number }) =>
    client.get('/diaries', { params: { page: 1, pageSize: 100, ...params } }),
  delete: (id: number) => client.delete(`/diaries/${id}`),
};

// ============== 管理端 - 管理员管理 ==============
export const adminAdminApi = {
  list: (params?: { page?: number; pageSize?: number }) =>
    client.get('/admins', { params: { page: 1, pageSize: 100, ...params } }),
  create: (data: any) => client.post('/admins', data),
  update: (id: number, data: any) => client.put(`/admins/${id}`, data),
  delete: (id: number) => client.delete(`/admins/${id}`),
  toggleStatus: (id: number) => client.put(`/admins/${id}/status`),
};
