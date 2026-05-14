import { create } from "zustand";

export const useAuthStore = create((set) => ({
  user: null,
  profile: null,
  isAuthenticated: false,
  isCheckingAuth: true,
  setUser: (user) =>
    set({ user, isAuthenticated: true, isCheckingAuth: false }),
  setProfile: (profile) => set({ profile }),
  logout: () =>
    set({
      user: null,
      profile: null,
      isAuthenticated: false,
      isCheckingAuth: false,
    }),
}));
