import { create } from 'zustand';
import { authApi } from '../api/auth';
import { storage } from '../utils/storage';

interface AuthState {
  isLoggedIn: boolean;
  adminName: string;
  loading: boolean;
  login: (username: string, password: string) => Promise<string>;
  register: (username: string, password: string, name: string, phone: string) => Promise<void>;
  logout: () => void;
  checkToken: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  isLoggedIn: false,
  adminName: '管理员',
  loading: true,

  login: async (username, password) => {
    const res = await authApi.login(username, password);
    storage.setToken(res.data.data.token);
    const infoRes = await authApi.getInfo();
    const name = infoRes.data.data?.name || username;
    set({ isLoggedIn: true, adminName: name });
    return name;
  },

  register: async (username, password, name, phone) => {
    await authApi.register(username, password, name, phone);
  },

  logout: () => {
    storage.removeToken();
    set({ isLoggedIn: false, adminName: '管理员' });
  },

  checkToken: async () => {
    const token = storage.getToken();
    if (!token) {
      set({ loading: false });
      return;
    }
    try {
      const res = await authApi.getInfo();
      set({ isLoggedIn: true, adminName: res.data.data?.name || '管理员', loading: false });
    } catch {
      storage.removeToken();
      set({ loading: false });
    }
  },
}));
