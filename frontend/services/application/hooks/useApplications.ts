import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  submitApplication,
  getMyApplications,
  getMyApplicationById,
} from "../api/application.apis";

import { ApplicationRequest, Application } from "../types/application.types";

export const useSubmitApplication = () => {
  const queryClient = useQueryClient();

  return useMutation<Application, Error, ApplicationRequest>({
    mutationFn: submitApplication,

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
