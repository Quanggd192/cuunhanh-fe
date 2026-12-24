"use client";
import Link from "next/link";
import { useState } from "react";
import { ChatButton, DutyStatus } from "@/components/provider-parts";
import { CategoryArt } from "@/components/category-art";
import { Button } from "@/components/ui/button";
import { Rating } from "@/components/ui/stars";
import { ListSkeleton, LoadError } from "@/components/ui/states";
import { formatPriceRange, formatVnd } from "@/lib/format";
import type { Listing } from "@/lib/types";
import { useCategoryName, useListing, useProvider } from "./queries";

function ProviderCard({ id }: { id: string }) {
  const { data: p } = useProvider(id);
  if (!p) return null;
  return (
    <div className="mt-6 border-t border-line pt-5">
      <p className="text-lg font-semibold">{p.name}</p>
      <div className="mt-1 flex flex-wrap gap-x-4">
        <DutyStatus onDuty={p.onDuty} />
        <Rating value={p.rating} count={p.reviewCount} />
      </div>
      <p className="mt-1 text-muted">
        {p.area}, đi trong {p.radiusKm} km
      </p>
    </div>
  );
}

export function ListingView({ id, listing }: { id: string; listing?: Listing }) {
  const query = useListing(id, listing);
  const nameOf = useCategoryName();
  const [shown, setShown] = useState(0);
  const l = query.data;
  if (!l || query.isError) {
    return (
      <div className="page py-8">
        {query.isError ? <LoadError error={query.error} retry={() => void query.refetch()} /> : <ListSkeleton />}
      </div>
    );
  }
  return (
    <div className="page grid gap-8 py-8 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
      <div>
        {l.images.length ? (
          <>
            <img
              src={l.images[shown] ?? l.images[0]}
              alt={`Ảnh ${shown + 1} của dịch vụ ${l.title}`}
              className="aspect-[4/3] w-full rounded-lg object-cover"
            />
            {l.images.length > 1 && (
              <div className="mt-3 flex gap-3">
                {l.images.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    aria-label={`Xem ảnh ${i + 1}`}
                    aria-pressed={i === shown}
                    onClick={() => setShown(i)}
                    className="rounded-lg border-3 border-transparent aria-pressed:border-primary"
                  >
                    <img src={src} alt="" className="size-18 rounded-sm object-cover" />
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <CategoryArt photo slug={l.category} className="aspect-[16/9] w-full rounded-2xl" iconClassName="size-32" />
        )}
        <h2 className="mt-8 text-xl font-semibold">Mô tả</h2>
        <p className="mt-2 max-w-prose whitespace-pre-line">{l.description}</p>
      </div>
      <div className="lg:sticky lg:top-24 lg:self-start">
        <Link href={`/danh-muc/${l.category}`} className="font-semibold text-primary underline underline-offset-4">
          {nameOf(l.category)}
        </Link>
        <h1 className="mt-2 display text-3xl sm:text-4xl">{l.title}</h1>
        <dl className="mt-5 space-y-3">
          <div>
            <dt className="text-muted">Giá tham khảo</dt>
            <dd className="text-2xl font-bold text-primary">{formatPriceRange(l.priceFrom, l.priceTo)}</dd>
          </div>
          <div>
            <dt className="text-muted">Phí tới nơi</dt>
            <dd className="text-lg font-semibold">
              {BigInt(l.travelFee) === BigInt(0) ? "Miễn phí" : formatVnd(l.travelFee)}
            </dd>
          </div>
        </dl>
        <ProviderCard id={l.providerId} />
        <div className="mt-5 flex flex-col gap-3">
          <ChatButton providerId={l.providerId} />
          <Button asChild variant="outline" size="lg">
            <Link href={`/tho/${l.providerId}`}>Xem hồ sơ thợ</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
