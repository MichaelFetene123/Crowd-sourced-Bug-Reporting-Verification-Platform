"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  loginAction,
  logoutAction,
  registerAction,
} from "@/server/controllers/auth.controller";

export function useLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loginAction,
    onSuccess: (result) => {
      if (result.ok) {
        queryClient.clear();
      }
    },
  });
}

export function useRegisterMutation() {
  return useMutation({
    mutationFn: registerAction,
    onSuccess: (result) => {
      if (result.ok) {
        toast.success("Account created successfully. Please sign in.");
      }
    },
  });
}

export function useLogoutMutation() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => logoutAction(),
    onSuccess: () => {
      queryClient.clear();
      router.push("/login");
      router.refresh();
    },
    onError: () => {
      toast.error("Failed to sign out.");
    },
  });
}
