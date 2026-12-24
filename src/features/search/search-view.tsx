"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ProviderMap } from "@/components/map";
import { PlaceField } from "@/components/place-field";
import { ProviderRow } from "@/components/provider-parts";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { Empty, ListSkeleton, LoadError } from "@/components/ui/states";
import { useCategories } from "@/features/catalog/queries";
import { distanceMeters, nearestArea } from "@/lib/geo";
import { useLocation } from "@/lib/location";
import { cn } from "@/lib/utils";
import { type SearchFilter, useProviderSearch, useProvidersOnMap } from "./queries";

const RADII = [2, 5, 10, 20];

function readNumber(raw: string | null, min: number, max: number) {
  const n = raw === null || raw === "" ? NaN : Number(raw);
  return n >= min && n <= max ? n : undefined;
}

export function SearchView() {
  const params = useSearchParams();
  const pathname = usePathname();
  const { place, setPlace } = useLocation();
  const { data: categories } = useCategories();
  const [activeId, setActiveId] = useState<string>();

  // URL là nguồn sự thật để chia sẻ và quay lại được; thiếu toạ độ thì lấy vị trí đã lưu.
  const lat = readNumber(params.get("lat"), -90, 90);
  const lng = readNumber(params.get("lng"), -180, 180);
  const center = lat !== undefined && lng !== undefined ? { lat, lng } : { lat: place.lat, lng: place.lng };
  const label =
    distanceMeters(center, place) < 30 ? place.label : `Gần ${nearestArea(center).name}, ${nearestArea(center).city}`;
  const filter: SearchFilter = {
    ...center,
    category: params.get("category") ?? undefined,
    r: readNumber(params.get("r"), 0.5, 20) ?? 5,
    onDuty: params.get("onDuty") === "true" || undefined,
    minRating: readNumber(params.get("minRating"), 1, 5),
  };

  function update(patch: Record<string, string | number | undefined>) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined || v === "") next.delete(k);
      else next.set(k, String(v));
    }
    // Lọc chỉ đổi dữ liệu ở trình duyệt nên không cần gọi lại server Next.
    window.history.replaceState(null, "", `${pathname}?${next}`);
  }

  const search = useProviderSearch(filter);
  const onMap = useProvidersOnMap(filter);
  const items = search.data?.pages.flatMap((p) => p.items) ?? [];
  const total = search.data?.pages[0].total;
  const active = onMap.data?.items.find((p) => p.id === activeId);
  const rows = active ? [active, ...items.filter((p) => p.id !== active.id)] : items;

  return (
    <div className="flex flex-1 flex-col lg:grid lg:h-[calc(100dvh-4rem)] lg:flex-none lg:grid-cols-[27rem_1fr]">
      <h1 className="sr-only">Tìm thợ quanh bạn</h1>
      <div className="h-[36dvh] lg:order-2 lg:h-auto">
        <ProviderMap
          center={center}
          radiusKm={filter.r}
          providers={onMap.data?.items ?? []}
          category={filter.category}
          activeId={activeId}
          onSelect={setActiveId}
        />
      </div>
      <div className="flex min-h-0 flex-col bg-white lg:border-r lg:border-line">
        <form
          aria-label="Bộ lọc"
          className="grid grid-cols-2 gap-2 border-b border-line p-4"
          onSubmit={(e) => e.preventDefault()}
        >
          <PlaceField
            className="col-span-2"
            value={{ ...center, label }}
            onChange={(p) => {
              setPlace(p);
              update({ lat: p.lat, lng: p.lng });
            }}
          />
          <Select
            aria-label="Loại thợ"
            value={filter.category ?? ""}
            onChange={(e) => update({ category: e.target.value })}
          >
            <option value="">Mọi loại thợ</option>
            {categories?.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </Select>
          <Select aria-label="Bán kính" value={filter.r} onChange={(e) => update({ r: e.target.value })}>
            {[...new Set([...RADII, filter.r])]
              .sort((a, b) => a - b)
              .map((r) => (
                <option key={r} value={r}>
                  Trong {String(r).replace(".", ",")} km
                </option>
              ))}
          </Select>
          <Select
            aria-label="Đánh giá"
            value={filter.minRating ?? ""}
            onChange={(e) => update({ minRating: e.target.value })}
          >
            <option value="">Mọi đánh giá</option>
            <option value="4">Từ 4 sao</option>
            <option value="4.5">Từ 4,5 sao</option>
          </Select>
          <label className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-lg px-2 font-semibold hover:bg-mist">
            <input
              type="checkbox"
              className="size-5 accent-duty"
              checked={!!filter.onDuty}
              onChange={(e) => update({ onDuty: e.target.checked ? "true" : undefined })}
            />
            Đang trực
          </label>
        </form>

        <div className={cn("min-h-0 flex-1 lg:overflow-y-auto", search.isPlaceholderData && "opacity-60")}>
          {search.isPending ? (
            <div className="p-4">
              <ListSkeleton rows={5} className="h-20" />
            </div>
          ) : search.isError ? (
            <div className="p-4">
              <LoadError error={search.error} retry={() => void search.refetch()} />
            </div>
          ) : (
            <>
              <p aria-live="polite" className="px-4 pt-4 pb-2 font-bold">
                {total ? `${total} thợ, gần nhất xếp trước` : "0 thợ"}
              </p>
              {total === 0 && (
                <div className="px-4 pb-4">
                  <Empty
                    title="Không có thợ nào khớp bộ lọc"
                    action={
                      filter.r < 20 ? (
                        <Button onClick={() => update({ r: 20 })}>Tìm trong 20 km</Button>
                      ) : (
                        <Button
                          onClick={() => update({ category: undefined, minRating: undefined, onDuty: undefined })}
                        >
                          Bỏ các bộ lọc khác
                        </Button>
                      )
                    }
                  >
                    Mở rộng bán kính, hoặc bỏ bớt điều kiện về đánh giá và tình trạng trực.
                  </Empty>
                </div>
              )}
              <ul className="divide-y divide-line border-y border-line empty:hidden">
                {rows.map((p) => (
                  <li key={p.id}>
                    <ProviderRow provider={p} active={p.id === activeId} category={filter.category} />
                  </li>
                ))}
              </ul>
              {search.hasNextPage && (
                <div className="p-4">
                  <Button
                    variant="outline"
                    className="w-full"
                    pending={search.isFetchingNextPage}
                    onClick={() => void search.fetchNextPage()}
                  >
                    Xem thêm thợ
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
