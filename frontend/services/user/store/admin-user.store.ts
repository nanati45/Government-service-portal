"use client";

import { create } from "zustand";

import type { UserRole } from "../types/user.types";
import type { AdminUser } from "../api/admin-user.api";

interface AdminUserState {
  selectedUser: AdminUser | null;

  searchEmail: string;

  selectedRole: UserRole | "ALL";

  setSelectedUser: (user: AdminUser | null) => void;

  setSearchEmail: (email: string) => void;

  setSelectedRole: (role: UserRole | "ALL") => void;

  clearSelectedUser: () => void;

  resetFilters: () => void;
}

export const useAdminUserStore = create<AdminUserState>((set) => ({
  selectedUser: null,

  searchEmail: "",

  selectedRole: "ALL",

  setSelectedUser: (user) =>
    set({
      selectedUser: user,
    }),

  setSearchEmail: (email) =>
    set({
      searchEmail: email,
    }),

  setSelectedRole: (role) =>
    set({
      selectedRole: role,
    }),

  clearSelectedUser: () =>
    set({
      selectedUser: null,
    }),

  resetFilters: () =>
    set({
      searchEmail: "",
      selectedRole: "ALL",
    }),
}));