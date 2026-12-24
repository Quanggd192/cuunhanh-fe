import type { Metadata } from "next";
import { NearbyRequests } from "@/features/requests/components/nearby-requests";

export const metadata: Metadata = { title: "Yêu cầu gần bạn" };
export default function Page() {
  return <NearbyRequests />;
}
