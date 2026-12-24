"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import type { NearbyRequest, Offer, OfferInput, RequestInput, ServiceRequest } from "@/lib/types";

export const requestKeys = {
  mine: ["me", "requests"] as const,
  one: (id: string) => ["me", "requests", id] as const,
  offers: (id: string) => ["me", "requests", id, "offers"] as const,
  nearby: ["me", "nearby"] as const,
};

export const useMyRequests = () => useQuery({ queryKey: requestKeys.mine, queryFn: () => api.get("/requests") });

export const useRequest = (id: string) =>
  useQuery({ queryKey: requestKeys.one(id), queryFn: () => api.get("/requests/{id}", { path: { id } }) });

export const useOffers = (id: string) =>
  useQuery({ queryKey: requestKeys.offers(id), queryFn: () => api.get("/requests/{id}/offers", { path: { id } }) });

export function useCreateRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: RequestInput) => api.post("/requests", { body }),
    onSuccess: (r) => {
      qc.setQueryData(requestKeys.one(r.id), r);
      void qc.invalidateQueries({ queryKey: requestKeys.mine, exact: true });
    },
  });
}

function useRequestAction<V>(run: (v: V) => Promise<ServiceRequest>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: (r) => qc.setQueryData(requestKeys.one(r.id), r),
    // Kể cả khi lỗi (ví dụ vừa hết hạn) cũng lấy lại trạng thái thật.
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: requestKeys.mine });
      void qc.invalidateQueries({ queryKey: ["me", "conversations"], exact: true });
    },
  });
}
export const useCancelRequest = () =>
  useRequestAction((id: string) => api.post("/requests/{id}/cancel", { path: { id } }));
export const useCompleteRequest = () =>
  useRequestAction((id: string) => api.post("/requests/{id}/complete", { path: { id } }));
export const useAcceptOffer = () =>
  useRequestAction((offerId: string) => api.post("/offers/{id}/accept", { path: { id: offerId } }));

export function useReviewRequest(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { rating: number; comment: string }) =>
      api.post("/requests/{id}/review", { path: { id }, body }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: requestKeys.mine });
      void qc.invalidateQueries({ queryKey: ["providers"] });
    },
  });
}

/* Phía thợ */
export const useNearbyRequests = () =>
  useQuery({ queryKey: requestKeys.nearby, queryFn: () => api.get("/requests/nearby") });

export function useUnlock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post("/requests/{id}/unlock", { path: { id } }),
    onSuccess: (r) => {
      qc.setQueryData<NearbyRequest[]>(requestKeys.nearby, (old) => old?.map((x) => (x.id === r.id ? r : x)));
      void qc.invalidateQueries({ queryKey: ["me", "wallet"] });
    },
  });
}

export function useSendOffer(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: OfferInput) => api.post("/requests/{id}/offers", { path: { id }, body }),
    onSuccess: (offer: Offer) =>
      qc.setQueryData<NearbyRequest[]>(requestKeys.nearby, (old) =>
        old?.map((x) => (x.id === id ? { ...x, myOffer: offer } : x)),
      ),
  });
}
