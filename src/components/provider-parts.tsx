"use client";
import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { useStartChat } from "@/features/chat/queries";
import { useCategoryName } from "@/features/catalog/queries";
import { errorMessage } from "@/lib/api-client";
import { formatDistance, formatPriceRange, formatVnd } from "@/lib/format";
import { useSession } from "@/lib/session";
import type { Listing, Provider } from "@/lib/types";
import { cn } from "@/lib/utils";
import { SignBoard } from "./sign-board";
import { Button, type buttonVariants } from "./ui/button";
import { Rating } from "./ui/stars";
import type { VariantProps } from "class-variance-authority";

export const DutyStatus = ({ onDuty }: { onDuty: boolean }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 font-semibold whitespace-nowrap",
      onDuty ? "text-duty" : "text-muted",
    )}
  >
    <span aria-hidden className={cn("size-2.5 rounded-full", onDuty ? "bg-duty" : "border-2 border-muted")} />
    {onDuty ? "Đang trực" : "Đang nghỉ"}
  </span>
);

export function ProviderSign({ categories, className }: { categories: string[]; className?: string }) {
  const nameOf = useCategoryName();
  return (
    <SignBoard
      slug={categories[0]}
      name={nameOf(categories[0])}
      className={cn("h-12 w-20 shrink-0 sm:h-14 sm:w-24", className)}
    />
  );
}

export function ProviderRow({
  provider: p,
  active,
  category,
  flush,
}: {
  provider: Provider;
  flush?: boolean;
  active?: boolean;
  category?: string;
}) {
  const nameOf = useCategoryName();
  const shown =
    category && p.categories.includes(category)
      ? [category, ...p.categories.filter((c) => c !== category)]
      : p.categories;
  return (
    <Link
      href={`/tho/${p.id}`}
      className={cn(
        "flex gap-3 px-4 py-4 hover:bg-mist sm:gap-4",
        flush && "px-0 sm:px-2",
        active && "bg-mist shadow-[inset_4px_0_0_var(--color-primary)]",
      )}
    >
      <ProviderSign categories={shown} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-lg leading-snug font-bold">{p.name}</h3>
          {p.distanceM !== undefined && <span className="shrink-0 font-bold">{formatDistance(p.distanceM)}</span>}
        </div>
        <p className="text-muted">{shown.map(nameOf).join(", ")}</p>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <DutyStatus onDuty={p.onDuty} />
          <Rating value={p.rating} count={p.reviewCount} />
        </div>
      </div>
    </Link>
  );
}

export function ListingRow({ listing: l, showProvider }: { listing: Listing; showProvider?: boolean }) {
  const nameOf = useCategoryName();
  return (
    <Link href={`/dich-vu/${l.id}`} className="flex gap-4 py-4 hover:bg-mist">
      {l.images[0] ? (
        <img src={l.images[0]} alt="" loading="lazy" className="h-20 w-28 shrink-0 rounded-sm object-cover" />
      ) : (
        <SignBoard slug={l.category} name={nameOf(l.category)} className="h-20 w-28 shrink-0" />
      )}
      <div className="min-w-0">
        <h3 className="font-bold">{l.title}</h3>
        <p className="font-semibold text-primary">{formatPriceRange(l.priceFrom, l.priceTo)}</p>
        <p className="text-sm text-muted">
          {showProvider
            ? `${l.providerName}, ${l.area}`
            : BigInt(l.travelFee) === BigInt(0)
              ? "Miễn phí tới nơi"
              : `Phí tới nơi ${formatVnd(l.travelFee)}`}
        </p>
      </div>
    </Link>
  );
}

export function ChatButton({
  providerId,
  className,
  variant,
}: { providerId: string; className?: string } & VariantProps<typeof buttonVariants>) {
  const user = useSession((s) => s.user);
  const start = useStartChat();
  const router = useRouter();
  const pathname = usePathname();
  if (user && (user.providerId === providerId || user.role === "admin")) return null;
  return (
    <Button
      size="lg"
      variant={variant}
      className={className}
      pending={start.isPending}
      onClick={() => {
        if (!user) return router.push(`/dang-nhap?next=${encodeURIComponent(pathname)}`);
        start.mutate(providerId, {
          onSuccess: (c) => router.push(`/tin-nhan/${c.id}`),
          onError: (e) => toast.error(errorMessage(e)),
        });
      }}
    >
      {!start.isPending && <MessageCircle />} Nhắn tin cho thợ
    </Button>
  );
}
