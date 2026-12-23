import type { Metadata } from "next";
import { PendingProviders } from "@/features/admin/pending-providers";

export const metadata: Metadata = { title: "Thợ chờ duyệt" };
export default function Page() {
  return <PendingProviders />;
}
