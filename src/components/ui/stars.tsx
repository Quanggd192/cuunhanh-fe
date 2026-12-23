import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

const starClass = (on: boolean) => cn("fill-current", on ? "text-[#e0a800]" : "text-[#cdd7ec]");

export const Rating = ({ value, count }: { value: number; count: number }) =>
  count === 0 ? (
    <span className="text-muted">Chưa có đánh giá</span>
  ) : (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <Star aria-hidden className={cn("size-4", starClass(true))} />
      <span className="sr-only">Điểm đánh giá</span>
      <b>{value.toFixed(1).replace(".", ",")}</b>
      <span className="text-muted">({count} đánh giá)</span>
    </span>
  );

export const StarRow = ({ value }: { value: number }) => (
  <span role="img" aria-label={`${value} trên 5 sao`} className="inline-flex">
    {[1, 2, 3, 4, 5].map((n) => (
      <Star key={n} aria-hidden className={cn("size-4", starClass(n <= value))} />
    ))}
  </span>
);

export function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <fieldset>
      <legend className="mb-1.5 font-semibold">Bạn chấm mấy sao?</legend>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <label
            key={n}
            className="cursor-pointer rounded-lg p-1 has-focus-visible:outline-3 has-focus-visible:outline-primary"
          >
            <input type="radio" name="rating" className="sr-only" checked={value === n} onChange={() => onChange(n)} />
            <span className="sr-only">{n} sao</span>
            <Star aria-hidden className={cn("size-10", starClass(n <= value))} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
