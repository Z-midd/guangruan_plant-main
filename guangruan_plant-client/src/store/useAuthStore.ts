import { create } from 'zustand';
import { authApi, profileApi } from '../api';

interface User {
  id: number;
  name: string;
  role: string;
  points: number;
  email?: string;
  phone?: string;
  studentNo?: string;
  avatar?: string;
  status: number;
}

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (data: { studentNo: string; name: string; password: string; email?: string; phone?: string; role?: string }) => Promise<void>;
  logout: () => void;
  checkToken: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isAuthenticated: false,
  user: null,
  loading: true,

  login: async (username, password) => {
    const res = await authApi.login(username, password);
    const { token, user } = res.data.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    set({ isAuthenticated: true, user });
  },

  register: async (data) => {
    const res = await authApi.register(data);
    const { token, user } = res.data.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    set({ isAuthenticated: true, user });
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ isAuthenticated: false, user: null });
  },

  checkToken: async () => {
    const token = localStorage.getItem('token');
    if (!token) { set({ loading: false }); return; }
    try {
      const res = await profileApi.get();
      set({ isAuthenticated: true, user: res.data.data, loading: false });
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      set({ isAuthenticated: false, user: null, loading: false });
    }
  },

  refreshProfile: async () => {
    try {
      const res = await profileApi.get();
      set({ user: res.data.data });
    } catch {}
  },
}));
