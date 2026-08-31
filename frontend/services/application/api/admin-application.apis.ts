import { api } from "@/services/api/api";
import type {
  Application,
  ApplicationStatus,
} from "../types/application.types";

export const getAllApplications = () =>
  api<Application[]>("/applications");

export const getApplicationById = (id: number) =>
  api<Application>(`/applications/${id}`);

export const updateApplicationStatus = (
  id: number,
  status: ApplicationStatus,
) =>
  api<Application>(`/applications/${id}/status?status=${status}`, {
    method: "PATCH",
  });