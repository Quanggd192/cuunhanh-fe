import type { Metadata } from "next";
import { RequestDetail } from "@/features/requests/components/request-detail";

export const metadata: Metadata = { title: "Theo dõi yêu cầu" };
export default async function RequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RequestDetail key={id} id={id} />;
}
