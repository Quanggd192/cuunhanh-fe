import type { Metadata } from "next";
import { ReviewForm } from "@/features/requests/components/review-form";

export const metadata: Metadata = { title: "Đánh giá thợ" };
export default async function ReviewPage({ params }: { params: Promise<{ requestId: string }> }) {
  return <ReviewForm requestId={(await params).requestId} />;
}
