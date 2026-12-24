"use client";
import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { LocationPicker } from "@/components/map";
import { DutyStatus, ProviderAvatar } from "@/components/provider-parts";
import { CategoryArt } from "@/components/category-art";
import { Button } from "@/components/ui/button";
import { Rating } from "@/components/ui/stars";
import { Empty, ListSkeleton, LoadError } from "@/components/ui/states";
import { useCategoryName } from "@/features/catalog/queries";
import { errorMessage } from "@/lib/api-client";
import { formatCountdown, formatDistance, formatVnd } from "@/lib/format";
import type { Offer, ServiceRequest } from "@/lib/types";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/utils";
import { useAcceptOffer, useCancelRequest, useCompleteRequest, useOffers, useRequest } from "../queries";
import { StatusBadge } from "./status";

const onError = (e: unknown) => void toast.error(errorMessage(e));

function Countdown({ expiresAt, onExpire }: { expiresAt: string; onExpire: () => void }) {
  const left = Date.parse(expiresAt) - useNow();
  const over = left <= 0;
  useEffect(() => {
    if (over) onExpire();
  }, [over, onExpire]);
  return (
    <p className="flex items-baseline gap-2">
      <span className="text-muted">Còn nhận báo giá</span>
      <b role="timer" className="text-2xl tabular-nums">
        {formatCountdown(left)}
      </b>
    </p>
  );
}

export function OfferList({
  offers,
  canAccept,
  pendingId,
  onAccept,
}: {
  offers: Offer[];
  canAccept: boolean;
  pendingId?: string;
  onAccept: (o: Offer) => void;
}) {
  const [sort, setSort] = useState<"price" | "eta">("price");
  const sorted = [...offers].sort((a, b) =>
    sort === "eta"
      ? a.etaMinutes - b.etaMinutes
      : BigInt(a.price) < BigInt(b.price)
        ? -1
        : BigInt(a.price) > BigInt(b.price)
          ? 1
          : 0,
  );
  return (
    <>
      {offers.length > 1 && (
        <div role="group" aria-label="Sắp xếp báo giá" className="mb-3 flex gap-2">
          {(
            [
              ["price", "Rẻ nhất trước"],
              ["eta", "Tới sớm nhất trước"],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              aria-pressed={sort === k}
              onClick={() => setSort(k)}
              className="min-h-10 rounded-lg bg-mist px-3 text-sm font-semibold aria-pressed:bg-primary aria-pressed:text-white"
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <ul className="divide-y divide-line border-y border-line">
        {sorted.map((o) => (
          <li
            key={o.id}
            className={cn("grid gap-x-4 gap-y-3 px-2 py-4 sm:grid-cols-[1fr_auto]", canAccept && "arrive")}
          >
            <div className="flex gap-4">
              <ProviderAvatar provider={o.provider} className="hidden sm:flex" />
              <div>
                <Link href={`/tho/${o.provider.id}`} className="text-lg font-bold underline-offset-4 hover:underline">
                  {o.provider.name}
                </Link>
                <div className="flex flex-wrap gap-x-4 text-sm">
                  <Rating value={o.provider.rating} count={o.provider.reviewCount} />
                  {o.provider.distanceM !== undefined && <span>Cách {formatDistance(o.provider.distanceM)}</span>}
                </div>
                {o.note && <p className="mt-1.5 max-w-prose">{o.note}</p>}
              </div>
            </div>
            <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-2">
              <div className="sm:text-right">
                <p className="text-xl font-bold text-primary">{formatVnd(o.price)}</p>
                <p className="text-sm">Tới trong {o.etaMinutes} phút</p>
              </div>
              {canAccept && (
                <Button
                  pending={pendingId === o.id}
                  disabled={!!pendingId}
                  onClick={() => onAccept(o)}
                  aria-label={`Chọn ${o.provider.name}`}
                >
                  Chọn thợ này
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function Matched({ request: r, offer }: { request: ServiceRequest; offer: Offer }) {
  const complete = useCompleteRequest();
  const p = offer.provider;
  return (
    <section className="rounded-2xl bg-mist p-6">
      <h2 className="text-xl font-semibold">
        {r.status === "matched" ? `${p.name} đang tới` : `${p.name} đã làm xong`}
      </h2>
      <p className="mt-1">
        Giá đã chốt <b>{formatVnd(offer.price)}</b>
        {r.status === "matched" && (
          <>
            , dự kiến tới trong <b>{offer.etaMinutes} phút</b>
          </>
        )}
        .
      </p>
      <div className="mt-2">
        <DutyStatus onDuty={p.onDuty} />
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        {r.status === "matched" && (
          <ConfirmDialog
            title="Việc đã xong?"
            description="Xác nhận khi thợ đã làm xong và hai bên thanh toán đủ."
            confirm="Xác nhận đã xong"
            onConfirm={() => complete.mutateAsync(r.id).catch(onError)}
            trigger={<Button>Việc đã xong</Button>}
          />
        )}
        {r.status === "completed" && !r.reviewed && (
          <Button asChild variant="primary">
            <Link href={`/danh-gia/${r.id}`}>Đánh giá thợ</Link>
          </Button>
        )}
        {r.conversationId && (
          <Button asChild variant="outline">
            <Link href={`/tin-nhan/${r.conversationId}`}>
              <MessageCircle /> Nhắn tin
            </Link>
          </Button>
        )}
      </div>
    </section>
  );
}

export function RequestDetail({ id }: { id: string }) {
  const request = useRequest(id);
  const offers = useOffers(id);
  const accept = useAcceptOffer();
  const cancel = useCancelRequest();
  const nameOf = useCategoryName();
  const r = request.data;
  const { refetch } = request;

  if (request.isError || !r) {
    return (
      <div className="page py-8">
        {request.isError ? <LoadError error={request.error} retry={() => void refetch()} /> : <ListSkeleton />}
      </div>
    );
  }
  const accepted = offers.data?.find((o) => o.id === r.acceptedOfferId);
  const waiting = r.status === "open";

  return (
    <div className="page grid gap-10 py-8 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-8">
        <header>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <StatusBadge status={r.status} />
            {waiting && <Countdown expiresAt={r.expiresAt} onExpire={refetch} />}
          </div>
          <h1 className="mt-3 max-w-[40ch] text-2xl font-bold">{r.description}</h1>
        </header>

        {accepted && <Matched request={r} offer={accepted} />}

        {!accepted && (
          <section>
            <h2 aria-live="polite" className="mb-3 text-xl font-semibold">
              {offers.data?.length ? `${offers.data.length} báo giá` : "Báo giá"}
            </h2>
            {offers.isError ? (
              <LoadError error={offers.error} retry={() => void offers.refetch()} />
            ) : !offers.data ? (
              <ListSkeleton rows={2} />
            ) : offers.data.length === 0 ? (
              waiting ? (
                <Empty title="Đã báo cho thợ quanh bạn">
                  Báo giá sẽ hiện ở đây ngay khi thợ gửi, thường trong vài phút. Bạn không cần tải lại trang.
                </Empty>
              ) : (
                <Empty
                  title="Không có báo giá nào"
                  action={
                    <Button asChild variant="urgent">
                      <Link href={`/yeu-cau/moi?category=${r.category}`}>Đăng lại yêu cầu</Link>
                    </Button>
                  }
                >
                  Thử đăng lại với bán kính rộng hơn.
                </Empty>
              )
            ) : (
              <OfferList
                offers={offers.data}
                canAccept={waiting}
                pendingId={accept.isPending ? accept.variables : undefined}
                onAccept={(o) =>
                  accept.mutate(o.id, { onSuccess: () => toast.success(`Đã chọn ${o.provider.name}`), onError })
                }
              />
            )}
          </section>
        )}
      </div>

      <aside className="space-y-4">
        <div className="flex items-center gap-3">
          <CategoryArt slug={r.category} className="size-14" />
          <p className="text-xl font-semibold">{nameOf(r.category)}</p>
        </div>
        <p>
          <b>{r.address}</b>
          <br />
          <span className="text-muted">Báo cho thợ trong {r.radiusKm} km</span>
        </p>
        <div className="h-56 overflow-hidden rounded-lg">
          <LocationPicker value={r} radiusKm={waiting ? r.radiusKm : undefined} />
        </div>
        {r.images.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {r.images.map((src, i) => (
              <img key={src} src={src} alt={`Ảnh ${i + 1} của yêu cầu`} className="size-24 rounded-lg object-cover" />
            ))}
          </div>
        )}
        {waiting && (
          <ConfirmDialog
            title="Huỷ yêu cầu này?"
            description="Các báo giá đã nhận sẽ mất và thợ được báo là bạn không cần nữa."
            confirm="Huỷ yêu cầu"
            danger
            onConfirm={() => cancel.mutateAsync(r.id).catch(onError)}
            trigger={
              <Button variant="ghost" className="-ml-4 text-danger">
                Huỷ yêu cầu
              </Button>
            }
          />
        )}
      </aside>
    </div>
  );
}
