import { type ComponentProps, type ReactNode, useId } from "react";
import { cn } from "@/lib/utils";

const control =
  "w-full rounded-lg border border-[#8794bb] bg-white px-3 text-base text-foreground placeholder:text-[#6a759b] aria-invalid:border-2 aria-invalid:border-urgent";

export const Input = ({ className, ...p }: ComponentProps<"input">) => (
  <input className={cn(control, "h-12", className)} {...p} />
);
export const Textarea = ({ className, ...p }: ComponentProps<"textarea">) => (
  <textarea className={cn(control, "min-h-28 py-2.5", className)} {...p} />
);
export const Select = ({ className, ...p }: ComponentProps<"select">) => (
  <select className={cn(control, "h-12 pr-8", className)} {...p} />
);

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: (a11y: { id: string; "aria-invalid": boolean; "aria-describedby": string | undefined }) => ReactNode;
}

/** Nhãn, gợi ý và lỗi gắn đúng với ô nhập. */
export function Field({ label, hint, error, className, children }: FieldProps) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block font-semibold">
        {label}
      </label>
      {children({ id, "aria-invalid": !!error, "aria-describedby": note ? `${id}-note` : undefined })}
      {note && (
        <p
          id={`${id}-note`}
          role={error ? "alert" : undefined}
          className={cn("text-sm", error ? "font-medium text-urgent" : "text-muted")}
        >
          {note}
        </p>
      )}
    </div>
  );
}
