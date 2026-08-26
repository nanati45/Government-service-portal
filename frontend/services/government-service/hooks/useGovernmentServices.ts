"use client";

import { useCallback, useEffect, useState } from "react";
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
  syncPendingGovernmentServices,
  getPendingSyncCount,
} from "../api/government-service.api";

import type {
  GovernmentServiceRequest,
} from "../types/government-service.types";

export const useGetAllGovernmentServices = () => {
  return useQuery({
    queryKey: ["government-services"],
    queryFn: getAllGovernmentServices,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};

export const useGetActiveGovernmentServices = () => {
  return useQuery({
    queryKey: ["government-services", "active"],
    queryFn: getActiveGovernmentServices,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};

export const useGetInactiveGovernmentServices = () => {
  return useQuery({
    queryKey: ["government-services", "inactive"],
    queryFn: getInactiveGovernmentServices,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};

export const useGetGovernmentServiceById = (id: number) => {
  return useQuery({
    queryKey: ["government-services", id],
    queryFn: () => getGovernmentServiceById(id),
    enabled: id > 0,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};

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

export const useDeleteGovernmentService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteGovernmentService(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["government-services"],
      });
    },
  });
};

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

export const useGovernmentServiceSync = () => {
  const queryClient = useQueryClient();
  const [isSyncing, setIsSyncing] = useState(false);

  const {
    data: pendingCount = 0,
    refetch: refetchPendingCount,
  } = useQuery({
    queryKey: ["government-services", "sync-queue-count"],
    queryFn: getPendingSyncCount,
    refetchOnWindowFocus: false,
    staleTime: 0,
  });

  const syncNow = useCallback(async () => {
    if (
      typeof navigator !== "undefined" &&
      !navigator.onLine
    ) {
      return { synced: 0, failed: 0 };
    }

    setIsSyncing(true);

    try {
      const result = await syncPendingGovernmentServices();

      if (result.synced > 0) {
        queryClient.invalidateQueries({
          queryKey: ["government-services"],
        });
      }

      await refetchPendingCount();

      return result;
    } finally {
      setIsSyncing(false);
    }
  }, [queryClient, refetchPendingCount]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    syncNow();

    window.addEventListener("online", syncNow);

    return () => {
      window.removeEventListener("online", syncNow);
    };
  }, [syncNow]);

  return {
    isSyncing,
    pendingCount,
    syncNow,
  };
};