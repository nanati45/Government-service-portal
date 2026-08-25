import { api } from "@/services/api/api";

import type {
  GovernmentServiceRequest,
  GovernmentServiceResponse,
} from "../types/government-service.types";

// CREATE
export const createGovernmentService = async (
  data: GovernmentServiceRequest
): Promise<GovernmentServiceResponse> => {
  return api<GovernmentServiceResponse>("/services", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

// GET ALL
export const getAllGovernmentServices = async (): Promise<
  GovernmentServiceResponse[]
> => {
  return api<GovernmentServiceResponse[]>("/services");
};

// GET ACTIVE
export const getActiveGovernmentServices = async (): Promise<
  GovernmentServiceResponse[]
> => {
  return api<GovernmentServiceResponse[]>("/services/active");
};

// GET INACTIVE
export const getInactiveGovernmentServices = async (): Promise<
  GovernmentServiceResponse[]
> => {
  return api<GovernmentServiceResponse[]>("/services/inactive");
};

// GET BY ID
export const getGovernmentServiceById = async (
  id: number
): Promise<GovernmentServiceResponse> => {
  return api<GovernmentServiceResponse>(`/services/${id}`);
};

// UPDATE
export const updateGovernmentService = async (
  id: number,
  data: GovernmentServiceRequest
): Promise<GovernmentServiceResponse> => {
  return api<GovernmentServiceResponse>(`/services/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

// SOFT DELETE → ACTIVE to INACTIVE
export const deleteGovernmentService = async (
  id: number
): Promise<{ message: string }> => {
  return api<{ message: string }>(`/services/${id}`, {
    method: "DELETE",
  });
};

// PERMANENT DELETE
export const permanentlyDeleteGovernmentService = async (
  id: number
): Promise<{ message: string }> => {
  return api<{ message: string }>(`/services/${id}/permanent`, {
    method: "DELETE",
  });
};

// ACTIVATE → INACTIVE to ACTIVE
export const activateGovernmentService = async (
  id: number
): Promise<{ message: string }> => {
  return api<{ message: string }>(`/services/${id}/activate`, {
    method: "PATCH",
  });
};