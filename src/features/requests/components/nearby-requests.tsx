"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { LockKeyhole, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { CategoryArt } from "@/components/category-art";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Empty, ListSkeleton, LoadError, PageTitle } from "@/components/ui/states";
import { useCategoryName } from "@/features/catalog/queries";
import { useMyProvider } from "@/features/provider/queries";
import { ApiError, errorMessage } from "@/lib/api-client";
import { formatCountdown, formatDistance, formatRelative, formatVnd } from "@/lib/format";
import type { NearbyRequest } from "@/lib/types";
import { useNow } from "@/lib/use-now";
import { useNearbyRequests, useSendOffer, useUnlock } from "../queries";
import { offerSchema } from "../schema";

function OfferForm({ id }: { id: string }) {
  const send = useSendOffer(id);
  const form = useForm({
    resolver: zodResolver(offerSchema),
    defaultValues: { price: "", etaMinutes: "" as string | number, note: "" },
  });
  const { errors } = form.formState;
  return (
    <form
      noValidate
      aria-label="Gửi báo giá"
      className="mt-4 grid gap-4 rounded-lg bg-mist p-4 sm:grid-cols-2"
      onSubmit={form.handleSubmit((v) =>
        // Gửi xong form biến mất, nên chờ promise thay vì callback của mutate().
        send
          .mutateAsync(v)
          .then(() => toast.success("Đã gửi báo giá"))
          .catch((e) => toast.error(errorMessage(e))),
      )}
    >
      <Field label="Giá trọn gói (₫)" error={errors.price?.message}>
        {(a) => <Input {...a} {...form.register("price")} inputMode="numeric" placeholder="150.000" />}
      </Field>
      <Field label="Tới nơi sau (phút)" error={errors.etaMinutes?.message}>
        {(a) => <Input {...a} {...form.register("etaMinutes")} inputMode="numeric" placeholder="15" />}
      </Field>
      <Field label="Lời nhắn" className="sm:col-span-2" error={errors.note?.message}>
        {(a) => <Input {...a} {...form.register("note")} placeholder="Giá đã gồm công và phụ tùng" />}
      </Field>
      <Button type="submit" className="sm:col-span-2" pending={send.isPending}>
        Gửi báo giá
      </Button>
    </form>
  );
}

const OFFER_TEXT = { pending: "Đang chờ khách chọn", accepted: "Khách đã chọn bạn", declined: "Khách chọn thợ khác" };

function RequestItem({ request: r, now }: { request: NearbyRequest; now: number }) {
  const unlock = useUnlock();
  const router = useRouter();
  const nameOf = useCategoryName();
  const left = Date.parse(r.expiresAt) - now;
  const open = r.status === "open" && left > 0;
  return (
    <li className="py-5">
      <div className="flex gap-4">
        <CategoryArt slug={r.category} className="size-14" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap justify-between gap-x-4">
            <b className="text-lg">
              {nameOf(r.category)}, cách {formatDistance(r.distanceM)}
            </b>
            <span className="text-sm text-muted">
              {open ? (
                <>
                  Còn <b className="tabular-nums">{formatCountdown(left)}</b>
                </>
              ) : (
                formatRelative(r.createdAt, now)
              )}
            </span>
          </div>
          <p className="max-w-prose">{r.description}</p>
        </div>
      </div>
      {r.images.length > 0 && (
        <div className="mt-3 flex gap-2">
          {r.images.map((src, i) => (
            <img key={src} src={src} alt={`Ảnh ${i + 1} của khách`} className="size-20 rounded-lg object-cover" />
          ))}
        </div>
      )}

      {r.contact ? (
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
          <b>{r.contact.name}</b>
          <a
            href={`tel:${r.contact.phone}`}
            className="inline-flex min-h-10 items-center gap-2 font-semibold text-primary underline underline-offset-4"
          >
            <Phone className="size-4" /> {r.contact.phone}
          </a>
          <a
            href={`https://www.openstreetmap.org/?mlat=${r.contact.lat}&mlon=${r.contact.lng}#map=17/${r.contact.lat}/${r.contact.lng}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-10 items-center gap-2 font-semibold text-primary underline underline-offset-4"
          >
            <MapPin className="size-4" /> {r.contact.address}
          </a>
        </div>
      ) : (
        open && (
          <Button
            className="mt-4"
            pending={unlock.isPending}
            onClick={() =>
              unlock.mutate(r.id, {
                onSuccess: () => toast.success(`Đã mở khoá, trừ ${formatVnd(r.unlockFee)}`),
                onError: (e) =>
                  toast.error(
                    errorMessage(e),
                    e instanceof ApiError && e.status === 402
                      ? { action: { label: "Nạp tiền", onClick: () => router.push("/tho/vi") } }
                      : undefined,
                  ),
              })
            }
          >
            {!unlock.isPending && <LockKeyhole />} Mở khoá liên hệ, {formatVnd(r.unlockFee)}
          </Button>
        )
      )}
      {r.myOffer ? (
        <p className="mt-3 rounded-lg bg-mist px-4 py-3">
          Bạn báo <b>{formatVnd(r.myOffer.price)}</b>, tới sau {r.myOffer.etaMinutes} phút.{" "}
          <b>
            {r.status === "cancelled"
              ? "Khách đã huỷ"
              : r.status === "completed" && r.myOffer.status === "accepted"
                ? "Việc đã xong"
                : OFFER_TEXT[r.myOffer.status]}
          </b>
          {r.myOffer.status === "accepted" && (
            <>
              .{" "}
              <Link href="/tin-nhan" className="font-semibold text-primary underline underline-offset-4">
                Nhắn tin cho khách
              </Link>
            </>
          )}
        </p>
      ) : (
        r.unlocked && open && <OfferForm id={r.id} />
      )}
    </li>
  );
}

export function NearbyRequests() {
  const { data, isError, error, refetch } = useNearbyRequests();
  const { data: me } = useMyProvider();
  const now = useNow();
  return (
    <>
      <PageTitle
        note={me && `Trong ${me.radiusKm} km quanh ${me.area}. Mở khoá để xem số điện thoại, địa chỉ và gửi báo giá.`}
      >
        Yêu cầu gần bạn
      </PageTitle>
      {me?.status === "approved" && !me.onDuty && (
        <p className="mb-4 rounded-lg bg-notice px-4 py-3 font-medium">
          Bạn đang nghỉ nên không được báo khi có yêu cầu mới.{" "}
          <Link href="/tho/bang-dieu-khien" className="font-bold underline underline-offset-4">
            Bật trực
          </Link>
        </p>
      )}
      {isError ? (
        <LoadError error={error} retry={() => void refetch()} />
      ) : !data ? (
        <ListSkeleton />
      ) : data.length === 0 ? (
        <Empty title="Chưa có yêu cầu nào quanh bạn">
          Yêu cầu mới sẽ tự hiện ở đây. Muốn nhận nhiều hơn, tăng bán kính phục vụ trong hồ sơ.
        </Empty>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {data.map((r) => (
            <RequestItem key={r.id} request={r} now={now} />
          ))}
        </ul>
      )}
    </>
  );
}
