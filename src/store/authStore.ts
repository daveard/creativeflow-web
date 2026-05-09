import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../types';
import { API_BASE } from '../api/config';

const STORAGE_KEY = 'agency-token';

interface AuthStore {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  setUser: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      setAuth: (user, token) => {
        localStorage.setItem(STORAGE_KEY, token);
        set({ user, token });
      },
      setUser: (user) => set({ user }),
      logout: () => {
        const { token } = get();
        if (token) {
          fetch(`${API_BASE}/v1/auth/logout`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
          }).catch(() => {});
        }
        localStorage.removeItem(STORAGE_KEY);
        set({ user: null, token: null });
      },
    }),
    { name: 'auth-storage', partialize: (state) => ({ user: state.user }) }
  )
);

export function getStoredToken(): string | null {
  return localStorage.getItem(STORAGE_KEY);
}
