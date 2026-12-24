"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export const usePendingProviders = () =>
  useQuery({ queryKey: ["me", "admin", "providers"], queryFn: () => api.get("/admin/providers") });

export function useDecideProvider() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string; approve: boolean; reason?: string }) =>
      api.post("/admin/providers/{id}/decision", { path: { id }, body }),
    onSettled: () => qc.invalidateQueries({ queryKey: ["me", "admin", "providers"] }),
  });
}

export const useReports = () =>
  useQuery({ queryKey: ["me", "admin", "reports"], queryFn: () => api.get("/admin/reports") });

export function useResolveReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: "dismiss" | "suspend" }) =>
      api.post("/admin/reports/{id}/resolve", { path: { id }, body: { action } }),
    onSettled: () => qc.invalidateQueries({ queryKey: ["me", "admin", "reports"] }),
  });
}

export const useSendReport = () =>
  useMutation({
    mutationFn: (body: { providerId: string; reason: string; detail: string }) => api.post("/reports", { body }),
  });
