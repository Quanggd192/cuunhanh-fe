import type { Metadata } from "next";
import { RequestList } from "@/features/requests/components/request-list";

export const metadata: Metadata = { title: "Yêu cầu của tôi" };
export default function RequestsPage() {
  return <RequestList />;
}
