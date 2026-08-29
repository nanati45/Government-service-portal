"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getAllUsers,
  getUserById,
  searchUserByEmail,
  getUsersByRole,
  userExists,
  deleteUser,
  updateUserRole,
  activateUser,
  deactivateUser,
} from "../api/admin-user.api";

import type { UserRole } from "../types/user.types";

export const useAdminUsers = () => {
  return useQuery({
    queryKey: ["admin-users"],
    queryFn: getAllUsers,
  });
};

export const useAdminUser = (id: number) => {
  return useQuery({
    queryKey: ["admin-user", id],
    queryFn: () => getUserById(id),
    enabled: !!id,
  });
};

export const useSearchAdminUser = (email: string) => {
  return useQuery({
    queryKey: ["admin-user-search", email],
    queryFn: () => searchUserByEmail(email),
    enabled: email.trim().length > 0,
  });
};

export const useAdminUsersByRole = (role?: UserRole) => {
  return useQuery({
    queryKey: ["admin-users", "role", role],
    queryFn: () => getUsersByRole(role as UserRole),
    enabled: !!role,
  });
};

export const useAdminUserExists = (email: string) => {
  return useQuery({
    queryKey: ["admin-user-exists", email],
    queryFn: () => userExists(email),
    enabled: email.trim().length > 0,
  });
};

export const useDeleteAdminUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteUser(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({
        queryKey: ["admin-users"],
      });

      queryClient.removeQueries({
        queryKey: ["admin-user", id],
      });
    },
  });
};

export const useUpdateUserRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      role,
    }: {
      id: number;
      role: UserRole;
    }) => updateUserRole(id, role),

    onSuccess: (updatedUser) => {
      queryClient.invalidateQueries({
        queryKey: ["admin-users"],
      });

      queryClient.setQueryData(
        ["admin-user", updatedUser.id],
        updatedUser
      );
    },
  });
};

export const useActivateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => activateUser(id),
    onSuccess: (activatedUser) => {
      queryClient.invalidateQueries({
        queryKey: ["admin-users"],
      });

      queryClient.setQueryData(
        ["admin-user", activatedUser.id],
        activatedUser
      );
    },
  });
};

export const useDeactivateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deactivateUser(id),
    onSuccess: (deactivatedUser) => {
      queryClient.invalidateQueries({
        queryKey: ["admin-users"],
      });

      queryClient.setQueryData(
        ["admin-user", deactivatedUser.id],
        deactivatedUser
      );
    },
  });
};