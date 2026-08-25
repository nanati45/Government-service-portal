import { api } from "../../api/api";

import {
  Application,
  ApplicationRequest,
} from "../types/application.types";

export const submitApplication = async (
  data: ApplicationRequest
): Promise<Application> => {
  return api("/applications", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const getMyApplications =
  async (): Promise<Application[]> => {
    return api("/applications/my", {
      method: "GET",
    });
  };

export const getMyApplicationById = async (
  id: number
): Promise<Application> => {
  return api(`/applications/my/${id}`, {
    method: "GET",
  });
};
