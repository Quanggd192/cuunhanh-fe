"use client";
import Link from "next/link";
import { useProviderSearch } from "@/features/search/queries";
import { useLocation } from "@/lib/location";
import { ProviderRow } from "./provider-parts";
import { Button } from "./ui/button";
import { Empty, ListSkeleton, LoadError } from "./ui/states";

export function NearbyOnDuty() {
  const { place, chosen } = useLocation();
  const search = useProviderSearch({ lat: place.lat, lng: place.lng, r: 5, onDuty: true });
  const items = search.data?.pages[0].items.slice(0, 6);
  return (
    <section className="page py-12 lg:py-16">
      <h2 className="sign-type text-2xl text-primary sm:text-3xl">Đang trực gần đây</h2>
      <p className="mt-1 mb-4 text-muted">
        Quanh {place.label}, trong 5 km.{!chosen && " Chọn vị trí của bạn ở ô tìm kiếm để xem đúng hơn."}
      </p>
      {search.isPending ? (
        <ListSkeleton rows={4} className="h-20" />
      ) : search.isError ? (
        <LoadError error={search.error} retry={() => void search.refetch()} />
      ) : items!.length === 0 ? (
        <Empty title="Chưa có thợ nào đang trực quanh đây">Tìm rộng hơn trên bản đồ, hoặc đổi vị trí khác.</Empty>
      ) : (
        <ul className="grid border-t border-line md:grid-cols-2 md:gap-x-8">
          {items!.map((p) => (
            <li key={p.id} className="border-b border-line">
              <ProviderRow flush provider={p} />
            </li>
          ))}
        </ul>
      )}
      <Button asChild variant="outline" className="mt-6">
        <Link href={`/tim-kiem?lat=${place.lat}&lng=${place.lng}&r=5`}>Xem tất cả trên bản đồ</Link>
      </Button>
    </section>
  );
}
