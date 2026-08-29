"use client";

import { create } from "zustand";

import type { UserRole } from "../types/user.types";
import type { AdminUser } from "../api/admin-user.api";

interface AdminUserState {
  users: AdminUser[];
  selectedUser: AdminUser | null;
  searchEmail: string;
  selectedRole: UserRole | "ALL";
  isLoading: boolean;
  error: string | null;

  setUsers: (users: AdminUser[]) => void;
  setSelectedUser: (user: AdminUser | null) => void;
  setSearchEmail: (email: string) => void;
  setSelectedRole: (role: UserRole | "ALL") => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  clearSelectedUser: () => void;
  resetFilters: () => void;
  resetState: () => void;
}

export const useAdminUserStore = create<AdminUserState>((set) => ({
  users: [],
  selectedUser: null,
  searchEmail: "",
  selectedRole: "ALL",
  isLoading: false,
  error: null,

  setUsers: (users) =>
    set({
      users: users,
    }),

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

  setLoading: (isLoading) =>
    set({
      isLoading: isLoading,
    }),

  setError: (error) =>
    set({
      error: error,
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

  resetState: () =>
    set({
      users: [],
      selectedUser: null,
      searchEmail: "",
      selectedRole: "ALL",
      isLoading: false,
      error: null,
    }),
}));