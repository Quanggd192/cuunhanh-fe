"use client";
import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export interface SearchFilter {
  category?: string;
  lat: number;
  lng: number;
  r: number;
  onDuty?: boolean;
  minRating?: number;
}

export const useProviderSearch = (filter: SearchFilter) =>
  useInfiniteQuery({
    queryKey: ["search", filter],
    queryFn: ({ pageParam, signal }) =>
      api.get("/providers", { query: { ...filter, limit: 10, cursor: pageParam ?? undefined }, signal }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
    placeholderData: keepPreviousData,
  });

/** Bản đồ cần mọi thợ trong bán kính, không chỉ trang danh sách đang xem. */
export const useProvidersOnMap = (filter: SearchFilter) =>
  useQuery({
    queryKey: ["search-map", filter],
    queryFn: ({ signal }) => api.get("/providers", { query: { ...filter, limit: 200 }, signal }),
    placeholderData: keepPreviousData,
  });
