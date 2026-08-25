"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { loginUser } from "../api/user.api";
import { useUserStore } from "../store/user.store";

import type { LoginRequest, LoginResponse } from "../types/user.types";

export const useLogin = () => {
  const router = useRouter();

  const setLogin = useUserStore((state) => state.setLogin);

  return useMutation<LoginResponse, Error, LoginRequest>({
    mutationFn: loginUser,

    onSuccess: (data) => {
      console.log("LOGIN SUCCESS");
      console.log("User:", data);

      // Save JWT
      localStorage.setItem("token", data.token);

      // Save user to Zustand
      setLogin(data.token, {
        id: data.userId,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        role: data.role,
      });

      // Redirect according to role
      if (data.role === "ADMIN") {
        router.push("/dashboard/admin");
      }

      if (data.role === "CITIZEN") {
        router.push("/dashboard/citizen");
      }
    },

    onError: (error) => {
      console.error("LOGIN FAILED");
      console.error(error);
    },
  });
};
