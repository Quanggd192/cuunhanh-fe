"use client";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/states";

const loading = () => <Skeleton className="size-full rounded-none" />;

export const ProviderMap = dynamic(() => import("./provider-map"), { ssr: false, loading });
export const LocationPicker = dynamic(() => import("./location-picker"), { ssr: false, loading });
