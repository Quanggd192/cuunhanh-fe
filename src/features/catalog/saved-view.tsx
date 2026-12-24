"use client";
import Link from "next/link";
import { ServiceCard } from "@/components/service-card";
import { Button } from "@/components/ui/button";
import { Empty, ListSkeleton, LoadError, PageTitle } from "@/components/ui/states";
import { useSaved } from "@/lib/saved";
import { useListings } from "./queries";

export function SavedView() {
  const ids = useSaved((s) => s.ids);
  const { data, isError, error, refetch } = useListings({});
  const items = ids.flatMap((id) => data?.find((l) => l.id === id) ?? []);
  return (
    <div className="page py-8">
      <PageTitle>Dịch vụ đã lưu</PageTitle>
      {isError ? (
        <LoadError error={error} retry={() => void refetch()} />
      ) : !data ? (
        <ListSkeleton />
      ) : items.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((l) => (
            <li key={l.id}>
              <ServiceCard listing={l} />
            </li>
          ))}
        </ul>
      ) : (
        <Empty
          title="Bạn chưa lưu dịch vụ nào"
          action={
            <Button asChild>
              <Link href="/">Xem dịch vụ phổ biến</Link>
            </Button>
          }
        >
          Bấm hình trái tim trên một dịch vụ để lưu lại, lần sau tìm nhanh hơn.
        </Empty>
      )}
    </div>
  );
}
