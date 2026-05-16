import { create } from 'zustand';
import { apiClient } from '@/src/lib/api';
import { clearTokens, hasToken } from '@/src/lib/auth';
import type { User } from '@/src/features/auth/auth.types';

interface UserStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  setUser: (user: User) => void;
  clearUser: () => void;
  /** Call on app start — fetches /auth/me if a token exists */
  hydrateFromToken: () => Promise<void>;
}

export const useUserStore = create<UserStore>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setUser: (user) => set({ user, isAuthenticated: true, isLoading: false }),

  clearUser: () => {
    clearTokens();
    set({ user: null, isAuthenticated: false, isLoading: false });
  },

  hydrateFromToken: async () => {
    if (!hasToken()) {
      set({ isLoading: false });
      return;
    }
    set({ isLoading: true });
    const res = await apiClient.get<User>('/auth/me');
    if (res.success) {
      set({ user: res.data, isAuthenticated: true, isLoading: false });
      console.log('User session hydrated from token:', res.data);
    } else {
      clearTokens();
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
