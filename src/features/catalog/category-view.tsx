"use client";
import Image from "next/image";
import Link from "next/link";
import { ListingRow } from "@/components/provider-parts";
import { Button } from "@/components/ui/button";
import { Empty, ListSkeleton, LoadError } from "@/components/ui/states";
import { lookOf } from "@/lib/categories";
import type { Category, Listing } from "@/lib/types";
import { useListings } from "./queries";

export function CategoryView({ category, listings }: { category: Category; listings?: Listing[] }) {
  const query = useListings({ category: category.slug }, listings);
  const { photo } = lookOf(category.slug);
  return (
    <div className="page py-8">
      <div className="on-dark relative isolate overflow-hidden rounded-2xl bg-[#0f0b0a] px-6 py-10 text-white sm:px-10 lg:py-16">
        {photo && (
          <div className="absolute inset-y-0 right-0 -z-10 w-full opacity-35 md:w-3/5 md:opacity-100">
            <Image src={photo} alt="" fill priority sizes="(min-width: 768px) 60vw, 100vw" className="object-cover" />
            <div className="absolute inset-0 bg-linear-to-r from-[#0f0b0a] to-transparent to-60%" />
          </div>
        )}
        <div className="md:max-w-[50%]">
          <h1 className="display mb-3 text-4xl sm:text-5xl">{category.name}</h1>
          <p className="max-w-prose text-lg">{category.description}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button asChild variant="outline" className="border-white">
              <Link href={`/tim-kiem?category=${category.slug}`}>Tìm thợ trên bản đồ</Link>
            </Button>
            <Button asChild variant="urgent">
              <Link href={`/yeu-cau/moi?category=${category.slug}`}>Cần gấp</Link>
            </Button>
          </div>
        </div>
      </div>
      <h2 className="mt-10 mb-2 text-xl font-semibold">Dịch vụ và giá tham khảo</h2>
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
