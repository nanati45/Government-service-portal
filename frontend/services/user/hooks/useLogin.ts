"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";

import { loginUser } from "../api/user.api";
import { useUserStore } from "../store/user.store";

import type { LoginRequest, LoginResponse } from "../types/user.types";

export const useLogin = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setLogin = useUserStore((state) => state.setLogin);

  return useMutation<LoginResponse, Error, LoginRequest>({
    mutationFn: loginUser,

    onSuccess: (data) => {
      localStorage.setItem("token", data.token);

      setLogin(data.token, {
        id: data.userId,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        role: data.role,
      });

      const redirect = searchParams.get("redirect");

      if (redirect && redirect.startsWith("/")) {
        if (
          data.role === "ADMIN" &&
          redirect.startsWith("/dashboard/admin")
        ) {
          router.push(redirect);
          return;
        }

        if (
          data.role === "CITIZEN" &&
          redirect.startsWith("/dashboard/citizen")
        ) {
          router.push(redirect);
          return;
        }
      }

      if (data.role === "ADMIN") {
        router.push("/dashboard/admin");
        return;
      }

      if (data.role === "CITIZEN") {
        router.push("/dashboard/citizen");
        return;
      }
    },

    onError: (error) => {
      console.error(error);
    },
  });
};