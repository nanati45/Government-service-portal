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

import { ApplicationRequest, Application } from "../types/application.types";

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

  return useMutation<Application, Error, SubmitApplicationVariables>({
    mutationFn: ({ data, documents }) => submitApplication(data, documents),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["applications", "my"],
      });
    },
  });
};

export const useMyApplications = () => {
  return useQuery<Application[], Error>({
    queryKey: ["applications", "my"],
    queryFn: getMyApplications,
  });
};

export const useApplications = () => {
  const query = useMyApplications();

  return {
    ...query,
    applications: query.data ?? [],
    totalApplications: query.data?.length ?? 0,
  };
};

export const useMyApplication = (id: number) => {
  return useQuery<Application, Error>({
    queryKey: ["applications", "my", id],
    queryFn: () => getMyApplicationById(id),
    enabled: !!id,
  });
};

export const useUpdateMyApplication = () => {
  const queryClient = useQueryClient();

  return useMutation<Application, Error, UpdateApplicationVariables>({
    mutationFn: ({ id, data, documents }) => {
      if (documents && documents.length > 0) {
        return updateMyApplicationWithFiles(id, data, documents);
      }
      return updateMyApplication(id, data);
    },

    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["applications", "my"],
      });
      queryClient.invalidateQueries({
        queryKey: ["applications", "my", data.id],
      });
    },
  });
};

export const useCancelMyApplication = () => {
  const queryClient = useQueryClient();

  return useMutation<Application, Error, number>({
    mutationFn: (id) => cancelMyApplication(id),

    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["applications", "my"],
      });
      queryClient.invalidateQueries({
        queryKey: ["applications", "my", data.id],
      });
    },
  });
};

// ===== ADMIN HOOKS =====

export const useAllApplications = () => {
  return useQuery<Application[], Error>({
    queryKey: ["applications", "all"],
    queryFn: getAllApplications,
  });
};

export const useApplicationById = (id: number) => {
  return useQuery<Application, Error>({
    queryKey: ["applications", id],
    queryFn: () => getApplicationById(id),
    enabled: !!id,
  });
};

export const useUpdateApplicationStatus = () => {
  const queryClient = useQueryClient();

  return useMutation<
    Application,
    Error,
    { id: number; status: string }
  >({
    mutationFn: ({ id, status }) => updateApplicationStatus(id, status),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["applications"],
      });
    },
  });
};