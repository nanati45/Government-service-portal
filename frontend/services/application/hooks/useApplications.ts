// hooks/useApplications.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  submitApplication,
  getMyApplications,
  getMyApplicationById,
  updateMyApplication,
  updateMyApplicationWithFiles,
  cancelMyApplication,
  getAllApplications,
  getApplicationById,
  updateApplicationStatus,
} from "../api/application.apis";
import { Application } from "../types/application.types";

interface SubmitApplicationVariables {
  data: ApplicationRequest;
  documents?: File[];
}

interface UpdateApplicationVariables {
  id: number;
  data: ApplicationRequest;
  documents?: File[];
}

// ===== CITIZEN HOOKS =====

export const useSubmitApplication = () => {
  const queryClient = useQueryClient();

  return useMutation<Application, Error, FormData>({
    mutationFn: submitApplication,
    
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["applications", "my"],
      });
      
      queryClient.setQueryData(
        ["applications", "my", data.id],
        data
      );
    },
    
    onError: (error: Error) => {
      console.error("Failed to submit application:", error);
    },
  });
};

export const useMyApplications = () => {
  return useQuery<Application[], Error>({
    queryKey: ["applications", "my"],
    queryFn: getMyApplications,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });
};

export const useApplications = () => {
  const query = useMyApplications();

  return {
    ...query,
    applications: query.data ?? [],
    totalApplications: query.data?.length ?? 0,
    getStatusCounts: () => {
      const counts: Record<string, number> = {};
      (query.data ?? []).forEach(app => {
        counts[app.status] = (counts[app.status] || 0) + 1;
      });
      return counts;
    },
  };
};

export const useMyApplication = (id: number) => {
  return useQuery<Application, Error>({
    queryKey: ["applications", "my", id],
    queryFn: () => getMyApplicationById(id),
    enabled: !!id && !isNaN(id),
    staleTime: 5 * 60 * 1000,
  });
};

export const useCancelApplication = () => {
  const queryClient = useQueryClient();

  return useMutation<Application, Error, number>({
    
    onSuccess: (data, id) => {
      // Update the specific application in cache
      queryClient.setQueryData(
        ["applications", "my", id],
        data
      );
      
      // Invalidate the list
      queryClient.invalidateQueries({
        queryKey: ["applications", "my"],
      });
    },
  });
};