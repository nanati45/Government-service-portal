import { create } from "zustand";
import { persist } from "zustand/middleware";

interface User {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: string;
}

interface UserState {
  user: User | null;
  token: string | null;

  setUser: (user: User) => void;
  setLogin: (token: string, user: User) => void;

  clearUser: () => void;
  logout: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      token: null,

      // Register / set user
      setUser: (user) =>
        set({
          user,
        }),

      // Login
      setLogin: (token, user) =>
        set({
          token,
          user,
        }),

      // Clear user
      clearUser: () =>
        set({
          user: null,
          token: null,
        }),

      // Logout
      logout: () =>
        set({
          user: null,
          token: null,
        }),
    }),
    { name: "government-portal-user" },
  ),
);
