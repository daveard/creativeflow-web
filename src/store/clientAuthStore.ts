import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { API_BASE } from '../api/config';

interface Client {
  id: string;
  name: string;
  email: string;
  company: string | null;
  phone: string | null;
}

interface ClientAuthState {
  client: Client | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useClientAuthStore = create<ClientAuthState>()(
  persist(
    (set, get) => ({
      client: null,
      token: null,
      isLoading: false,
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`${API_BASE}/v1/client/login`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
            },
            body: JSON.stringify({ email, password }),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || 'Login failed');
          set({
            client: data.client,
            token: data.token,
            isLoading: false,
          });
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : 'Login failed';
          set({ error: message, isLoading: false });
          throw err;
        }
      },

      logout: async () => {
        const { token } = get();
        if (token) {
          await fetch(`${API_BASE}/v1/client/logout`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
          }).catch(() => {});
        }
        set({ client: null, token: null });
        localStorage.removeItem('client-auth');
      },

      checkAuth: async () => {
        const token = get().token;
        if (!token) return;
        try {
          const response = await fetch(`${API_BASE}/v1/client/me`, {
            headers: {
              'Accept': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
          });
          const data = await response.json();
          if (response.ok) {
            set({ client: data.client });
          } else {
            set({ client: null, token: null });
          }
        } catch {
          set({ client: null, token: null });
        }
      },
    }),
    {
      name: 'client-auth',
      partialize: (state) => ({ token: state.token }),
    }
  )
);
