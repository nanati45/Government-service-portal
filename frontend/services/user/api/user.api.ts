import { api } from "@/services/api/api";

import type {
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  LoginResponse,
} from "../types/user.types";

export const registerUser = async (
  data: RegisterRequest
): Promise<RegisterResponse> => {
  return api<RegisterResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const loginUser = async (
  data: LoginRequest
): Promise<LoginResponse> => {
  return api<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
};