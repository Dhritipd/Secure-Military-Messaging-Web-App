import { create } from 'zustand';

interface AuthState {
  token: string | null;
  user: { id: string; username: string } | null;
  privateKey: CryptoKey | null;
  setAuth: (token: string, user: { id: string; username: string }, privateKey: CryptoKey) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  privateKey: null,
  setAuth: (token, user, privateKey) => set({ token, user, privateKey }),
  logout: () => set({ token: null, user: null, privateKey: null }),
}));
