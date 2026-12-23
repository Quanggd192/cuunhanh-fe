"use client";
import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/lib/api-client";
import { uploadImage } from "@/lib/upload";

interface Props {
  label: string;
  hint?: string;
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
}

export function ImageUpload({ label, hint, value, onChange, max = 4 }: Props) {
  const id = useId();
  const [busy, setBusy] = useState(false);

  async function add(files: File[]) {
    setBusy(true);
    const results = await Promise.allSettled(files.slice(0, max - value.length).map(uploadImage));
    const ok = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
    for (const r of results) if (r.status === "rejected") toast.error(errorMessage(r.reason));
    if (files.length > max - value.length) toast.info(`Chỉ thêm được tối đa ${max} ảnh.`);
    if (ok.length) onChange([...value, ...ok]);
    setBusy(false);
  }

  return (
    <div>
      <p className="font-semibold">{label}</p>
      {hint && <p className="text-sm text-muted">{hint}</p>}
      <div className="mt-2 flex flex-wrap gap-3">
        {value.map((src, i) => (
          <div key={src} className="relative">
            <img src={src} alt={`Ảnh ${i + 1}`} className="size-24 rounded-lg object-cover" />
            <button
              type="button"
              aria-label={`Bỏ ảnh ${i + 1}`}
              onClick={() => onChange(value.filter((x) => x !== src))}
              className="absolute -top-2 -right-2 rounded-full bg-foreground p-1.5 text-white"
            >
              <X className="size-4" />
            </button>
          </div>
        ))}
        {value.length < max && (
          <label
            htmlFor={id}
            className="flex size-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-primary text-sm font-semibold text-primary hover:bg-mist has-focus-visible:outline-3"
          >
            {busy ? <LoaderCircle className="size-6 animate-spin" /> : <ImagePlus className="size-6" />}
            {busy ? "Đang tải" : "Thêm ảnh"}
            <input
              id={id}
              type="file"
              accept="image/*"
              multiple
              disabled={busy}
              className="sr-only"
              onChange={(e) => {
                const files = [...(e.target.files ?? [])];
                e.target.value = "";
                if (files.length) void add(files);
              }}
            />
          </label>
        )}
      </div>
    </div>
  );
}
