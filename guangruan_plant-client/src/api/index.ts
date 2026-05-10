import client from './client';

// ============== 用户认证 ==============
export const authApi = {
  login: (username: string, password: string) =>
    client.post('/client/auth/login', { username, password }),
  register: (data: { studentNo: string; name: string; password: string; email?: string; phone?: string }) =>
    client.post('/client/auth/register', data),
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
  list: (params?: { page?: number; pageSize?: number; status?: string }) =>
    client.get('/activities', { params: { page: 1, pageSize: 50, ...params } }),
};

// ============== 积分商品 ==============
export const productApi = {
  list: (params?: { page?: number; pageSize?: number; status?: number }) =>
    client.get('/products', { params: { page: 1, pageSize: 50, status: 1, ...params } }),
};

// ============== 兑换订单 ==============
export const orderApi = {
  myList: (params?: { page?: number; pageSize?: number }) =>
    client.get('/client/orders/my', { params: { page: 1, pageSize: 20, ...params } }),
  create: (productId: number | string) =>
    client.post('/client/orders', { productId }),
};

// ============== 日记 ==============
export const diaryApi = {
  myList: (params?: { page?: number; pageSize?: number }) =>
    client.get('/client/diaries/my', { params: { page: 1, pageSize: 20, ...params } }),
  create: (data: { plantId: number; plantName: string; adoptionId?: number; content: string; images?: string; diaryDate: string }) =>
    client.post('/client/diaries', data),
};
