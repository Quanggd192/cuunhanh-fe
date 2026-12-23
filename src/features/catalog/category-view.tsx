"use client";
import Link from "next/link";
import { ListingRow } from "@/components/provider-parts";
import { SignBoard } from "@/components/sign-board";
import { Button } from "@/components/ui/button";
import { Empty, ListSkeleton, LoadError } from "@/components/ui/states";
import type { Category, Listing } from "@/lib/types";
import { useListings } from "./queries";

export function CategoryView({ category, listings }: { category: Category; listings?: Listing[] }) {
  const query = useListings({ category: category.slug }, listings);
  return (
    <div className="page py-8">
      <div className="grid items-center gap-6 md:grid-cols-[20rem_1fr] md:gap-10">
        <h1>
          <SignBoard slug={category.slug} name={category.name} className="h-32 w-full" />
        </h1>
        <div>
          <p className="max-w-prose text-lg">{category.description}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button asChild>
              <Link href={`/tim-kiem?category=${category.slug}`}>Tìm thợ trên bản đồ</Link>
            </Button>
            <Button asChild variant="urgent">
              <Link href={`/yeu-cau/moi?category=${category.slug}`}>Cần gấp</Link>
            </Button>
          </div>
        </div>
      </div>
      <h2 className="mt-10 mb-2 text-xl font-bold">Dịch vụ và giá tham khảo</h2>
      {query.data ? (
        query.data.length ? (
          <ul className="grid border-t border-line md:grid-cols-2 md:gap-x-10">
            {query.data.map((l) => (
              <li key={l.id} className="border-b border-line">
                <ListingRow listing={l} showProvider />
              </li>
            ))}
          </ul>
        ) : (
          <Empty title="Chưa có dịch vụ nào trong mục này">Đăng yêu cầu gấp để thợ gần bạn chủ động báo giá.</Empty>
        )
      ) : query.isError ? (
        <LoadError error={query.error} retry={() => void query.refetch()} />
      ) : (
        <ListSkeleton />
      )}
    </div>
  );
}
