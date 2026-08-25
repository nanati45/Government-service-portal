"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createGovernmentService,
  getAllGovernmentServices,
  getActiveGovernmentServices,
  getInactiveGovernmentServices,
  getGovernmentServiceById,
  updateGovernmentService,
  deleteGovernmentService,
  permanentlyDeleteGovernmentService,
  activateGovernmentService,
} from "../api/government-service.api";

import type {
  GovernmentServiceRequest,
} from "../types/government-service.types";

// GET ALL
export const useGetAllGovernmentServices = () => {
  return useQuery({
    queryKey: ["government-services"],
    queryFn: getAllGovernmentServices,
  });
};

// GET ACTIVE
export const useGetActiveGovernmentServices = () => {
  return useQuery({
    queryKey: ["government-services", "active"],
    queryFn: getActiveGovernmentServices,
  });
};

// GET INACTIVE
export const useGetInactiveGovernmentServices = () => {
  return useQuery({
    queryKey: ["government-services", "inactive"],
    queryFn: getInactiveGovernmentServices,
  });
};

// GET BY ID
export const useGetGovernmentServiceById = (id: number) => {
  return useQuery({
    queryKey: ["government-services", id],
    queryFn: () => getGovernmentServiceById(id),
    enabled: !!id,
  });
};

// CREATE
export const useCreateGovernmentService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: GovernmentServiceRequest) =>
      createGovernmentService(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["government-services"],
      });
    },
  });
};

// UPDATE
export const useUpdateGovernmentService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: GovernmentServiceRequest;
    }) => updateGovernmentService(id, data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["government-services"],
      });

      queryClient.invalidateQueries({
        queryKey: ["government-services", variables.id],
      });
    },
  });
};

// SOFT DELETE
export const useDeleteGovernmentService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) =>
      deleteGovernmentService(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["government-services"],
      });
    },
  });
};

// PERMANENT DELETE
export const usePermanentlyDeleteGovernmentService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) =>
      permanentlyDeleteGovernmentService(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["government-services"],
      });
    },
  });
};

// ACTIVATE
export const useActivateGovernmentService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) =>
      activateGovernmentService(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["government-services"],
      });
    },
  });
};