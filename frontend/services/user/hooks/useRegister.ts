import { useMutation } from "@tanstack/react-query";

import { registerUser } from "../api/user.api";

import type {
  RegisterRequest,
  RegisterResponse,
} from "../types/user.types";

export const useRegister = () => {
  return useMutation<RegisterResponse, Error, RegisterRequest>({
    mutationFn: registerUser,

    onSuccess: (data) => {
      console.log("Registration successful:", data);
    },

    onError: (error) => {
      console.error("Registration failed:", error.message);
    },
  });
};