"use client";
import { create } from "zustand";
import { getMe, logout as authLogout } from "@/lib/auth";

interface User {
  id: number;
  full_name: string;
  email: string;
  role: string;
  preferred_provider: string;
  is_active: boolean;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  fetchUser: () => Promise<void>;
  logout: () => void;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  loading: true,
  fetchUser: async () => {
    try {
      const user = await getMe();
      set({ user, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },
  logout: () => {
    set({ user: null });
    authLogout();
  },
}));
