import { api } from "@/services/api/api";
import type { UserRole } from "../types/user.types";

export interface AdminUser {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  status?: string;
  isVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export const getCurrentUser = () => {
  console.log("[API] GET /users/me");
  return api<AdminUser>("/users/me");
};

export const deleteCurrentUser = () => {
  console.log("[API] DELETE /users/me");
  return api<void>("/users/me", {
    method: "DELETE",
  });
};

export const getAllUsers = () => {
  console.log("[API] GET /users");
  return api<AdminUser[]>("/users");
};

export const getUserById = (id: number) => {
  console.log("[API] GET /users/" + id);
  return api<AdminUser>(`/users/${id}`);
};

export const searchUserByEmail = (email: string) => {
  const endpoint = `/users/search?email=${encodeURIComponent(email)}`;
  console.log("[API] GET", endpoint);
  return api<AdminUser>(endpoint);
};

export const getUsersByRole = (role: UserRole) => {
  const endpoint = `/users/role/${encodeURIComponent(role)}`;
  console.log("[API] GET", endpoint);
  return api<AdminUser[]>(endpoint);
};

export const userExists = (email: string) => {
  const endpoint = `/users/exists?email=${encodeURIComponent(email)}`;
  console.log("[API] GET", endpoint);
  return api<boolean>(endpoint);
};

export const updateUserRole = (id: number, role: UserRole) => {
  const endpoint = `/users/${id}/role?role=${encodeURIComponent(role)}`;
  console.log("[API] PATCH", endpoint, {
    id,
    role,
  });
  return api<AdminUser>(endpoint, {
    method: "PATCH",
  });
};

export const activateUser = (id: number) => {
  const endpoint = `/users/${id}/activate`;
  console.log("[API] PATCH", endpoint);
  return api<AdminUser>(endpoint, {
    method: "PATCH",
  });
};

export const deactivateUser = (id: number) => {
  const endpoint = `/users/${id}/deactivate`;
  console.log("[API] PATCH", endpoint);
  return api<AdminUser>(endpoint, {
    method: "PATCH",
  });
};

export const deleteUser = (id: number) => {
  const endpoint = `/users/${id}`;
  console.log("[API] DELETE", endpoint);
  return api<void>(endpoint, {
    method: "DELETE",
  });
};