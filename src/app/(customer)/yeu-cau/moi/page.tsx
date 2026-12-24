import type { Metadata } from "next";
import { RequestForm } from "@/features/requests/components/request-form";

export const metadata: Metadata = { title: "Đăng yêu cầu gấp" };
export default async function NewRequestPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const { category } = await searchParams;
  return <RequestForm initialCategory={typeof category === "string" ? category : ""} />;
}
