import { create } from 'zustand';

interface AppState {
  sidebarOpen: boolean;
  profileOpen: boolean;
  toggleSidebar: () => void;
  openProfile: () => void;
  closeProfile: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  sidebarOpen: true,
  profileOpen: false,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  openProfile: () => set({ profileOpen: true }),
  closeProfile: () => set({ profileOpen: false }),
}));
