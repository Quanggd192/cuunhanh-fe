"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { useSession } from "@/lib/session";
import type { ProviderInput } from "@/lib/types";

export const useRequestOtp = () =>
  useMutation({ mutationFn: (phone: string) => api.post("/auth/otp/request", { body: { phone } }) });

export function useVerifyOtp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { phone: string; code: string }) => api.post("/auth/otp/verify", { body }),
    onSuccess: (session) => {
      qc.removeQueries({ queryKey: ["me"] });
      useSession.getState().signIn(session);
    },
  });
}

export function useSignOut() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post("/auth/logout"),
    onSuccess: () => {
      useSession.getState().clear();
      qc.removeQueries({ queryKey: ["me"] });
    },
  });
}

export function useRegisterProvider() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ProviderInput) => api.post("/providers", { body }),
    onSuccess: (session) => {
      useSession.getState().signIn(session);
      qc.removeQueries({ queryKey: ["me"] });
    },
  });
}
