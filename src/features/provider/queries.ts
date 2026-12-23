"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import type { ListingInput, ProviderInput } from "@/lib/types";

export const providerKeys = { me: ["me", "provider"] as const, wallet: ["me", "wallet"] as const };

export const useMyProvider = (enabled = true) =>
  useQuery({ queryKey: providerKeys.me, queryFn: () => api.get("/provider/me"), enabled });

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ProviderInput) => api.patch("/provider/me", { body }),
    onSuccess: (p) => {
      qc.setQueryData(providerKeys.me, p);
      void qc.invalidateQueries({ queryKey: ["me", "nearby"] });
      void qc.invalidateQueries({ queryKey: ["providers", p.id] });
    },
  });
}

export function useSetDuty() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { onDuty: boolean; lat?: number; lng?: number }) => api.put("/provider/me/duty", { body }),
    onSuccess: (p) => {
      qc.setQueryData(providerKeys.me, p);
      void qc.invalidateQueries({ queryKey: ["me", "nearby"] });
    },
  });
}

export const useWallet = () => useQuery({ queryKey: providerKeys.wallet, queryFn: () => api.get("/wallet") });

export function useTopup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (amount: string) => api.post("/wallet/topup", { body: { amount } }),
    onSuccess: (w) => qc.setQueryData(providerKeys.wallet, w),
  });
}

export function useSaveListing(id?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ListingInput) =>
      id ? api.patch("/listings/{id}", { path: { id }, body }) : api.post("/listings", { body }),
    onSuccess: (l) => {
      void qc.invalidateQueries({ queryKey: ["listings"] });
      void qc.invalidateQueries({ queryKey: ["listing", l.id] });
    },
  });
}

export function useDeleteListing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete("/listings/{id}", { path: { id } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["listings"] }),
  });
}
