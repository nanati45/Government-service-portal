import { api } from "../../api/api";
import { Application } from "../types/application.types";

export const submitApplication = async (
  data: FormData
): Promise<Application> => {
  return api<Application>("/applications", {
    method: "POST",
    body: data,
  });
};

export const getMyApplications = async (): Promise<Application[]> => {
  return api<Application[]>("/applications/my", {
    method: "GET",
  });
};

export const getMyApplicationById = async (
  id: number
): Promise<Application> => {
  return api<Application>(`/applications/my/${id}`, {
    method: "GET",
  });
};

export const cancelMyApplication = async (id: number): Promise<Application> => {
  return api<Application>(`/applications/my/${id}/cancel`, {
    method: "PATCH",
  });
};