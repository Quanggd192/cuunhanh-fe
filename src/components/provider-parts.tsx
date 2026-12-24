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
import { CategoryArt } from "./category-art";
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

/** Chưa có ảnh đại diện từ BE nên dùng chữ cái đầu của tên, nền theo nghề chính. */
export function ProviderAvatar({ provider: p, className }: { provider: Provider; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex size-14 shrink-0 items-center justify-center rounded-full bg-[#e3e3ef] text-xl font-semibold text-[#3a3b52]",
        className,
      )}
    >
      {p.name.trim().split(/\s+/).at(-1)?.[0]?.toUpperCase()}
      {p.onDuty && (
        <span className="absolute right-[4%] bottom-[4%] size-[22%] rounded-full border-2 border-white bg-duty" />
      )}
    </span>
  );
}

export function ProviderRow({
  provider: p,
  active,
  category,
  card,
}: {
  provider: Provider;
  card?: boolean;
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
        card &&
          "h-full rounded-2xl border border-line bg-white p-4 transition-shadow hover:bg-white hover:shadow-card sm:p-5",
        active && "bg-mist shadow-[inset_4px_0_0_var(--color-primary)]",
      )}
    >
      <ProviderAvatar provider={p} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-lg leading-snug font-semibold">{p.name}</h3>
          {p.distanceM !== undefined && <span className="shrink-0 font-semibold">{formatDistance(p.distanceM)}</span>}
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
  return (
    <Link href={`/dich-vu/${l.id}`} className="flex gap-4 py-4 hover:bg-mist">
      {l.images[0] ? (
        <img src={l.images[0]} alt="" loading="lazy" className="size-20 shrink-0 rounded-xl object-cover" />
      ) : (
        <CategoryArt photo slug={l.category} className="size-20" />
      )}
      <div className="min-w-0">
        <h3 className="font-semibold">{l.title}</h3>
        <p className="font-medium text-primary">{formatPriceRange(l.priceFrom, l.priceTo)}</p>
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
