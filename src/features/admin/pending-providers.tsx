"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Textarea } from "@/components/ui/field";
import { Empty, ListSkeleton, LoadError, PageTitle } from "@/components/ui/states";
import { useCategoryName } from "@/features/catalog/queries";
import { errorMessage } from "@/lib/api-client";
import { formatRelative } from "@/lib/format";
import type { ProviderMe } from "@/lib/types";
import { useDecideProvider, usePendingProviders } from "./queries";

export function PendingProviders() {
  const { data, isError, error, refetch } = usePendingProviders();
  const decide = useDecideProvider();
  const nameOf = useCategoryName();
  const [rejecting, setRejecting] = useState<ProviderMe | null>(null);
  const onError = (e: unknown) => void toast.error(errorMessage(e));
  return (
    <>
      <PageTitle note="Hồ sơ gửi trước xếp trước.">Thợ chờ duyệt</PageTitle>
      {isError ? (
        <LoadError error={error} retry={() => void refetch()} />
      ) : !data ? (
        <ListSkeleton />
      ) : data.length === 0 ? (
        <Empty title="Không còn hồ sơ nào chờ duyệt" />
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {data.map((p) => (
            <li key={p.id} className="grid gap-4 py-5 md:grid-cols-[1fr_auto]">
              <div>
                <h2 className="text-lg font-semibold">{p.name}</h2>
                <p>{p.categories.map(nameOf).join(", ")}</p>
                <p className="text-muted">
                  {p.area}, bán kính {p.radiusKm} km. Số điện thoại {p.phone}. Gửi{" "}
                  {formatRelative(p.createdAt).toLowerCase()}.
                </p>
                <p className="mt-2 max-w-prose">{p.bio}</p>
                {p.documents.length ? (
                  <div className="mt-3 flex gap-2">
                    {p.documents.map((src, i) => (
                      <img
                        key={src}
                        src={src}
                        alt={`Giấy tờ ${i + 1} của ${p.name}`}
                        className="h-28 rounded-lg object-cover"
                      />
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 font-semibold text-danger">Chưa gửi giấy tờ xác minh</p>
                )}
              </div>
              <div className="flex items-start gap-2">
                <Button
                  aria-label={`Duyệt ${p.name}`}
                  disabled={decide.isPending}
                  onClick={() =>
                    decide.mutate(
                      { id: p.id, approve: true },
                      { onSuccess: () => toast.success(`Đã duyệt ${p.name}`), onError },
                    )
                  }
                >
                  Duyệt
                </Button>
                <Button
                  variant="outline"
                  aria-label={`Từ chối ${p.name}`}
                  disabled={decide.isPending}
                  onClick={() => setRejecting(p)}
                >
                  Từ chối
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Dialog open={!!rejecting} onOpenChange={(o) => !o && setRejecting(null)}>
        <DialogContent
          title={`Từ chối ${rejecting?.name ?? ""}`}
          description="Thợ sẽ thấy lý do này và có thể sửa hồ sơ để gửi lại."
        >
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!rejecting) return;
              const reason = String(new FormData(e.currentTarget).get("reason")).trim();
              decide.mutate(
                { id: rejecting.id, approve: false, reason },
                {
                  onSuccess: () => {
                    toast.success(`Đã từ chối ${rejecting.name}`);
                    setRejecting(null);
                  },
                  onError,
                },
              );
            }}
          >
            <Field label="Lý do">
              {(a) => (
                <Textarea
                  {...a}
                  name="reason"
                  required
                  maxLength={300}
                  placeholder="Ví dụ: ảnh giấy tờ bị mờ, chụp lại giúp"
                />
              )}
            </Field>
            <Button type="submit" variant="danger" className="w-full" pending={decide.isPending}>
              Từ chối hồ sơ
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
