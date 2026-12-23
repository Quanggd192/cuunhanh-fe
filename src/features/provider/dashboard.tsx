"use client";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ListSkeleton, LoadError } from "@/components/ui/states";
import { Switch } from "@/components/ui/switch";
import { useCategoryName } from "@/features/catalog/queries";
import { useNearbyRequests } from "@/features/requests/queries";
import { errorMessage } from "@/lib/api-client";
import { formatDistance, formatVnd } from "@/lib/format";
import { locateMe } from "@/lib/location";
import { cn } from "@/lib/utils";
import { useMyProvider, useSetDuty, useWallet } from "./queries";

export function Dashboard() {
  const me = useMyProvider();
  const nearby = useNearbyRequests();
  const wallet = useWallet();
  const setDuty = useSetDuty();
  const nameOf = useCategoryName();
  const p = me.data;
  if (!p) return me.isError ? <LoadError error={me.error} retry={() => void me.refetch()} /> : <ListSkeleton />;

  async function toggle(onDuty: boolean) {
    // Bật trực thì gửi kèm vị trí hiện tại; không lấy được thì dùng vị trí trong hồ sơ.
    const here = onDuty ? await locateMe().catch(() => null) : null;
    setDuty.mutate(
      { onDuty, ...(here && { lat: here.lat, lng: here.lng }) },
      {
        onSuccess: () =>
          toast.success(
            !onDuty
              ? "Đã tắt trực"
              : here
                ? "Đã bật trực tại vị trí hiện tại"
                : "Đã bật trực theo vị trí trong hồ sơ, vì chưa lấy được vị trí hiện tại",
          ),
        onError: (e) => toast.error(errorMessage(e)),
      },
    );
  }

  const open = nearby.data?.filter((r) => r.status === "open") ?? [];
  const stats: [string, string][] = [
    ["Việc đã xong", String(p.jobCount)],
    ["Điểm đánh giá", p.reviewCount ? `${String(p.rating).replace(".", ",")} (${p.reviewCount})` : "Chưa có"],
    ["Số dư ví", wallet.data ? formatVnd(wallet.data.balance) : "…"],
  ];
  return (
    <div className="space-y-10">
      <h1 className="sr-only">Bảng điều khiển</h1>
      <label
        htmlFor="duty"
        className={cn(
          "flex cursor-pointer items-center justify-between gap-6 rounded-lg p-5 transition-colors sm:p-7",
          p.onDuty ? "bg-duty text-white" : "bg-mist",
        )}
      >
        <span>
          <span className="sign-type block text-2xl sm:text-3xl">{p.onDuty ? "Đang trực" : "Đang nghỉ"}</span>
          <span id="duty-note">
            {p.onDuty
              ? `Khách trong ${p.radiusKm} km quanh bạn đang thấy bạn.`
              : "Bật trực để khách thấy bạn và nhận yêu cầu gấp."}
          </span>
        </span>
        <Switch
          id="duty"
          aria-label="Bật trực"
          aria-describedby="duty-note"
          checked={p.onDuty}
          disabled={setDuty.isPending || p.status !== "approved"}
          onCheckedChange={(v) => void toggle(v)}
          className="h-10 w-18 data-[state=checked]:bg-sign [&>span]:size-8 [&>span]:data-[state=checked]:translate-x-8 [&>span]:data-[state=checked]:bg-foreground"
        />
      </label>

      <section>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold">Yêu cầu đang chờ báo giá</h2>
          <Button asChild variant="ghost" size="sm">
            <Link href="/tho/yeu-cau-gan-day">Xem tất cả</Link>
          </Button>
        </div>
        {nearby.isPending ? (
          <ListSkeleton rows={2} className="h-16" />
        ) : open.length === 0 ? (
          <p className="mt-2 text-muted">Chưa có yêu cầu nào trong khu vực của bạn. Yêu cầu mới sẽ tự hiện lên.</p>
        ) : (
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {open.slice(0, 4).map((r) => (
              <li key={r.id}>
                <Link href="/tho/yeu-cau-gan-day" className="flex justify-between gap-4 py-3 hover:bg-mist">
                  <span className="min-w-0">
                    <b>{nameOf(r.category)}</b>
                    <span className="block truncate text-muted">{r.description}</span>
                  </span>
                  <b className="shrink-0">{formatDistance(r.distanceM)}</b>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <dl className="grid gap-4 border-t border-line pt-6 sm:grid-cols-3">
        {stats.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-3 sm:block">
            <dt className="text-muted">{label}</dt>
            <dd className="text-xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
