"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Textarea } from "@/components/ui/field";
import { StarInput } from "@/components/ui/stars";
import { Empty, ListSkeleton, LoadError, PageTitle } from "@/components/ui/states";
import { errorMessage } from "@/lib/api-client";
import { useOffers, useRequest, useReviewRequest } from "../queries";

export function ReviewForm({ requestId }: { requestId: string }) {
  const router = useRouter();
  const request = useRequest(requestId);
  const offers = useOffers(requestId);
  const review = useReviewRequest(requestId);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const r = request.data;
  const provider = offers.data?.find((o) => o.id === r?.acceptedOfferId)?.provider;

  let body;
  if (request.isError) body = <LoadError error={request.error} retry={() => void request.refetch()} />;
  else if (!r || offers.isPending) body = <ListSkeleton rows={2} />;
  else if ((r.reviewed && !review.isSuccess) || r.status !== "completed") {
    body = (
      <Empty
        title={r.reviewed ? "Bạn đã đánh giá việc này" : "Chưa đánh giá được"}
        action={
          <Button asChild>
            <Link href={`/yeu-cau/${r.id}`}>Xem yêu cầu</Link>
          </Button>
        }
      >
        {!r.reviewed && "Hãy xác nhận việc đã xong rồi quay lại đánh giá."}
      </Empty>
    );
  } else {
    body = (
      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (!rating) return void toast.error("Chọn số sao trước khi gửi.");
          review.mutate(
            { rating, comment: comment.trim() },
            {
              onSuccess: () => {
                toast.success("Đã gửi đánh giá");
                router.push(provider ? `/tho/${provider.id}` : "/yeu-cau");
              },
              onError: (err) => toast.error(errorMessage(err)),
            },
          );
        }}
      >
        <StarInput value={rating} onChange={setRating} />
        <Field label="Nhận xét" hint="Không bắt buộc. Thợ tới có đúng hẹn, đúng giá không?">
          {(a) => <Textarea {...a} value={comment} maxLength={500} onChange={(e) => setComment(e.target.value)} />}
        </Field>
        <Button type="submit" size="lg" className="w-full" pending={review.isPending || review.isSuccess}>
          Gửi đánh giá
        </Button>
      </form>
    );
  }
  return (
    <div className="page max-w-xl py-8">
      <PageTitle note={r?.description}>{provider ? `Đánh giá ${provider.name}` : "Đánh giá thợ"}</PageTitle>
      {body}
    </div>
  );
}
