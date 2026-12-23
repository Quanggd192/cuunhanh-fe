import { signFor } from "@/lib/categories";
import { cn } from "@/lib/utils";

/** Biển hiệu của một nghề. Cỡ chữ co theo bề ngang biển để chữ luôn đầy mặt biển. */
export function SignBoard({ slug, name, className }: { slug: string; name: string; className?: string }) {
  const s = signFor(slug);
  return (
    <span
      className={cn("@container relative flex items-center justify-center overflow-hidden rounded-sm", className)}
      style={{ backgroundColor: s.bg, color: s.ink, border: `1px solid ${s.line}` }}
    >
      <span
        aria-hidden
        className="absolute inset-[max(3px,3cqw)] max-h-full border-2 @[8rem]:inset-1.5"
        style={{ borderColor: s.line }}
      />
      <span
        className="sign-type relative px-3 text-center whitespace-nowrap"
        style={{ fontSize: `clamp(0.55rem, ${(102 / Math.max(6, name.length)).toFixed(1)}cqw, 3.25rem)` }}
      >
        {name}
      </span>
    </span>
  );
}
