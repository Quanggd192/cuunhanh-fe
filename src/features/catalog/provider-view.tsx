"use client";
import { LocationPicker } from "@/components/map";
import { ChatButton, DutyStatus, ListingRow, ProviderAvatar } from "@/components/provider-parts";
import { Rating, StarRow } from "@/components/ui/stars";
import { ListSkeleton, LoadError } from "@/components/ui/states";
import { formatRelative } from "@/lib/format";
import type { Listing, Provider, Review } from "@/lib/types";
import { useCategoryName, useListings, useProvider, useReviews } from "./queries";
import { ReportDialog } from "./report-dialog";

export function ProviderView({
  id,
  ...initial
}: {
  id: string;
  provider?: Provider;
  reviews?: Review[];
  listings?: Listing[];
}) {
  const provider = useProvider(id, initial.provider);
  const reviews = useReviews(id, initial.reviews);
  const listings = useListings({ providerId: id }, initial.listings);
  const nameOf = useCategoryName();
  const p = provider.data;

  if (!p || (provider.isError && provider.error)) {
    return (
      <div className="page py-8">
        {provider.isError ? (
          <LoadError error={provider.error} retry={() => void provider.refetch()} />
        ) : (
          <ListSkeleton />
        )}
      </div>
    );
  }
  return (
    <div className="page grid gap-10 py-8 lg:grid-cols-[1fr_22rem]">
      <div>
        <header className="flex flex-col gap-5 sm:flex-row">
          <ProviderAvatar provider={p} className="size-24 text-4xl" />
          <div>
            <h1 className="display text-3xl sm:text-4xl">{p.name}</h1>
            <p className="text-lg text-muted">{p.categories.map(nameOf).join(", ")}</p>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
              <DutyStatus onDuty={p.onDuty} />
              <Rating value={p.rating} count={p.reviewCount} />
              <span>{p.jobCount} việc đã xong</span>
            </div>
          </div>
        </header>
        <p className="mt-6 max-w-prose text-lg">{p.bio}</p>
        <ChatButton providerId={p.id} className="mt-6 w-full sm:w-auto lg:hidden" />

        <h2 className="mt-10 text-xl font-semibold">Dịch vụ</h2>
        {listings.data?.length ? (
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {listings.data.map((l) => (
              <li key={l.id}>
                <ListingRow listing={l} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-muted">Thợ chưa đăng dịch vụ nào. Nhắn tin để hỏi giá.</p>
        )}

        <h2 className="mt-10 text-xl font-semibold">Đánh giá của khách</h2>
        {reviews.data?.length ? (
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {reviews.data.map((r) => (
              <li key={r.id} className="py-4">
                <div className="flex flex-wrap items-center gap-x-3">
                  <b>{r.authorName}</b>
                  <StarRow value={r.rating} />
                  <span className="text-sm text-muted" suppressHydrationWarning>
                    {formatRelative(r.createdAt)}
                  </span>
                </div>
                {r.comment && <p className="mt-1 max-w-prose">{r.comment}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-muted">Chưa có đánh giá nào.</p>
        )}
      </div>
      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <ChatButton providerId={p.id} className="hidden w-full lg:inline-flex" />
        <h2 className="text-xl font-semibold">Khu vực phục vụ</h2>
        <p>
          {p.area}, trong bán kính {p.radiusKm} km
        </p>
        <div className="h-64 overflow-hidden rounded-lg">
          <LocationPicker value={p} radiusKm={p.radiusKm} />
        </div>
        <ReportDialog providerId={p.id} />
      </aside>
    </div>
  );
}
