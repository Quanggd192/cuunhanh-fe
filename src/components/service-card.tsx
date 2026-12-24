"use client";
import { Heart, Star } from "lucide-react";
import Link from "next/link";
import { useCategoryName } from "@/features/catalog/queries";
import { formatVnd } from "@/lib/format";
import { useSaved } from "@/lib/saved";
import type { Listing } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CategoryArt } from "./category-art";

export function ServiceCard({ listing: l }: { listing: Listing }) {
  const nameOf = useCategoryName();
  const saved = useSaved((s) => s.ids.includes(l.id));
  const toggle = useSaved((s) => s.toggle);
  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-card">
      <div className="relative h-36">
        {l.images[0] ? (
          <img src={l.images[0]} alt="" loading="lazy" className="size-full object-cover" />
        ) : (
          <CategoryArt photo slug={l.category} className="size-full rounded-none" />
        )}
        <span className="absolute top-2.5 left-2.5 rounded-full bg-primary px-3 py-1 text-sm font-semibold text-white">
          {nameOf(l.category)}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="leading-snug font-semibold">
          <Link href={`/dich-vu/${l.id}`} className="after:absolute after:inset-0">
            {l.title}
          </Link>
        </h3>
        <p className="mt-1 truncate text-sm text-muted">
          {l.providerName}, {l.area.split(", ")[0]}
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3 text-sm">
          <span className="flex items-center gap-1 whitespace-nowrap">
            <Star aria-hidden className="size-4 fill-current text-star" />
            {l.providerReviewCount ? (
              <>
                {l.providerRating.toFixed(1).replace(".", ",")}{" "}
                <span className="text-muted">({l.providerReviewCount})</span>
              </>
            ) : (
              <span className="text-muted">Mới</span>
            )}
          </span>
          <b className="font-semibold whitespace-nowrap text-primary">Từ {formatVnd(l.priceFrom)}</b>
        </div>
      </div>
      <button
        type="button"
        aria-pressed={saved}
        aria-label={`Lưu ${l.title}`}
        onClick={() => toggle(l.id)}
        className="absolute top-1 right-1 z-10 flex size-11 items-center justify-center rounded-full text-white [filter:drop-shadow(0_1px_3px_rgb(0_0_0/0.6))]"
      >
        <Heart className={cn("size-6", saved && "fill-[#ff3b3b] text-[#ff3b3b]")} />
      </button>
    </article>
  );
}
