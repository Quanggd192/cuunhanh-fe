"use client";
import { queryOptions, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import type { Category, Listing, Provider, Review } from "@/lib/types";

/** Dữ liệu SSR hiện ngay nhưng coi là cũ, trình duyệt sẽ lấy lại bản mới nhất. */
const fromServer = <T>(initialData?: T) => ({ initialData, initialDataUpdatedAt: 0 });

export const categoriesQuery = queryOptions({
  queryKey: ["categories"],
  queryFn: () => api.get("/categories"),
  staleTime: Infinity,
});
export const useCategories = (initial?: Category[]) =>
  useQuery({ ...categoriesQuery, ...(initial && fromServer(initial)) });

export function useCategoryName() {
  const { data } = useCategories();
  return (slug: string) => data?.find((c) => c.slug === slug)?.name ?? slug;
}

export const useProvider = (id: string, initial?: Provider) =>
  useQuery({
    queryKey: ["providers", id],
    queryFn: () => api.get("/providers/{id}", { path: { id } }),
    ...fromServer(initial),
  });

export const useReviews = (id: string, initial?: Review[]) =>
  useQuery({
    queryKey: ["providers", id, "reviews"],
    queryFn: () => api.get("/providers/{id}/reviews", { path: { id } }),
    ...fromServer(initial),
  });

export const useListings = (filter: { providerId?: string; category?: string }, initial?: Listing[]) =>
  useQuery({
    queryKey: ["listings", filter],
    queryFn: () => api.get("/listings", { query: filter }),
    ...fromServer(initial),
  });

export const useListing = (id: string, initial?: Listing) =>
  useQuery({
    queryKey: ["listing", id],
    queryFn: () => api.get("/listings/{id}", { path: { id } }),
    ...fromServer(initial),
  });
