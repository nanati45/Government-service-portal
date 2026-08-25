import { api } from "@/services/api/api";
import type { UserRole } from "../types/user.types";

export interface AdminUser {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
}

export const getAllUsers = () => api<AdminUser[]>("/users");

export const getUserById = (id: number) => api<AdminUser>(`/users/${id}`);

export const searchUserByEmail = (email: string) =>
  api<AdminUser>(`/users/search?email=${encodeURIComponent(email)}`);

export const getUsersByRole = (role: UserRole) =>
  api<AdminUser[]>(`/users/role/${role}`);

export const userExists = (email: string) =>
  api<boolean>(`/users/exists?email=${encodeURIComponent(email)}`);

export const deleteUser = (id: number) =>
  api<void>(`/users/${id}`, { method: "DELETE" });

export const deleteMyAccount = () =>
  api<void>("/users/me", { method: "DELETE" });

export const changeMyPassword = (
  currentPassword: string,
  newPassword: string,
) =>
  api<void>(
    `/users/me/change-password?currentPassword=${encodeURIComponent(currentPassword)}&newPassword=${encodeURIComponent(newPassword)}`,
    { method: "PUT" },
  );

export const updateUserRole = (id: number, role: UserRole) =>
  api<AdminUser>(`/users/${id}/role?role=${role}`, {
    method: "PATCH",
  });
