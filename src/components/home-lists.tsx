"use client";
import { ArrowRight, Flame, type LucideIcon, MapPin, Star } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useCategoryName, useListings } from "@/features/catalog/queries";
import { useProviderSearch } from "@/features/search/queries";
import { formatDistance } from "@/lib/format";
import { useLocation } from "@/lib/location";
import type { Listing } from "@/lib/types";
import { ProviderAvatar } from "./provider-parts";
import { ServiceCard } from "./service-card";
import { Empty, LoadError, Skeleton } from "./ui/states";

function SectionHead({
  icon: Icon,
  href,
  more,
  children,
}: {
  icon: LucideIcon;
  href: string;
  more: string;
  children: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-4">
      <h2 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight">
        <Icon aria-hidden className="size-7 fill-primary text-primary" />
        {children}
      </h2>
      <Link href={href} className="flex shrink-0 items-center gap-1.5 py-2 font-medium text-primary hover:underline">
        {more} <ArrowRight aria-hidden className="size-4" />
      </Link>
    </div>
  );
}

const Loading = ({ className }: { className: string }) => (
  <div role="status" aria-label="Đang tải" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {[0, 1, 2, 3].map((i) => (
      <Skeleton key={i} className={className} />
    ))}
  </div>
);

/** Mỗi nghề lấy một dịch vụ của thợ có nhiều đánh giá nhất, rồi chọn bốn. */
function pickPopular(listings: Listing[]) {
  const seen = new Set<string>();
  return [...listings]
    .sort((a, b) => b.providerReviewCount - a.providerReviewCount || b.providerRating - a.providerRating)
    .filter((l) => !seen.has(l.category) && seen.add(l.category))
    .slice(0, 4);
}

export function PopularServices({ initial }: { initial?: Listing[] }) {
  const listings = useListings({}, initial);
  return (
    <section>
      <SectionHead icon={Flame} href="/tim-kiem" more="Xem tất cả">
        Dịch vụ phổ biến
      </SectionHead>
      {listings.data ? (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {pickPopular(listings.data).map((l) => (
            <li key={l.id}>
              <ServiceCard listing={l} />
            </li>
          ))}
        </ul>
      ) : listings.isError ? (
        <LoadError error={listings.error} retry={() => void listings.refetch()} />
      ) : (
        <Loading className="h-64 rounded-2xl" />
      )}
    </section>
  );
}

export function NearbyPartners() {
  const { lat, lng, label } = useLocation((s) => s.place);
  const search = useProviderSearch({ lat, lng, r: 5, onDuty: true });
  const nameOf = useCategoryName();
  const items = search.data?.pages[0].items.slice(0, 4);
  return (
    <section>
      <SectionHead icon={MapPin} href={`/tim-kiem?lat=${lat}&lng=${lng}&r=5&onDuty=true`} more="Xem thêm">
        Thợ gần bạn
      </SectionHead>
      {items ? (
        items.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {items.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/tho/${p.id}`}
                  className="flex h-full items-center gap-3 rounded-2xl border border-line bg-white p-3 transition-shadow hover:shadow-card"
                >
                  <ProviderAvatar provider={p} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{p.name}</span>
                    <span className="block truncate text-sm text-muted">{nameOf(p.categories[0])}</span>
                    <span className="flex items-center gap-1 text-sm whitespace-nowrap">
                      <Star aria-hidden className="size-4 fill-current text-star" />
                      {p.rating.toFixed(1).replace(".", ",")}
                      <span className="text-muted">
                        ({p.reviewCount}), cách {formatDistance(p.distanceM ?? 0)}
                      </span>
                    </span>
                  </span>
                  <span className="self-start rounded-full bg-[#d9f3e4] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-[#07592f]">
                    Đang trực
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Empty title="Chưa có thợ nào đang trực trong 5 km">
            Đang tìm quanh {label}. Đổi vị trí ở đầu trang nếu chưa đúng.
          </Empty>
        )
      ) : search.isError ? (
        <LoadError error={search.error} retry={() => void search.refetch()} />
      ) : (
        <Loading className="h-22 rounded-2xl" />
      )}
    </section>
  );
}
