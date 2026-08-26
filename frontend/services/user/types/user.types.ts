"use client";

import { create } from "zustand";

export type UserRole = "ADMIN" | "CITIZEN";

export interface User {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
}

interface UserState {
  user: User | null;
  setUser: (user: User) => void;
  clearUser: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,

  setUser: (user) =>
    set({
      user,
    }),

  clearUser: () => {
    localStorage.removeItem("token");

    set({
      user: null,
    });
  },
}));

export interface RegisterRequest {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export interface RegisterResponse {
  message: string;
  userId: number;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  token: string;
  userId: number;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
}