"use client";
import { LocateFixed, MapPin, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/lib/api-client";
import { AREAS, type LatLng, nearestArea } from "@/lib/geo";
import { geocode, locateMe, type Place } from "@/lib/location";
import { cn } from "@/lib/utils";
import { LocationPicker } from "./map";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogTrigger } from "./ui/dialog";
import { Input } from "./ui/field";

const pinned = (p: LatLng): Place => ({ ...p, label: `Điểm ghim gần ${nearestArea(p).name}, ${nearestArea(p).city}` });

/** Ô vị trí: định vị, tra địa chỉ, chọn khu vực hoặc ghim trên bản đồ. */
export function PlaceField({
  value,
  onChange,
  className,
}: {
  value: Place;
  onChange: (p: Place) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[] | null>(null);
  const [busy, setBusy] = useState<"gps" | "search" | null>(null);

  async function run(kind: "gps" | "search", job: () => Promise<void>) {
    setBusy(kind);
    try {
      await job();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }
  const choices = results ?? AREAS.map((a) => ({ lat: a.lat, lng: a.lng, label: `${a.name}, ${a.city}` }));

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) {
          setDraft(value);
          setResults(null);
          setQuery("");
        }
      }}
    >
      <DialogTrigger
        className={cn(
          "flex h-12 w-full items-center gap-2 rounded-lg border border-[#8794bb] bg-white px-3 text-left text-foreground hover:bg-mist",
          className,
        )}
        aria-label={`Vị trí: ${value.label}. Bấm để đổi`}
      >
        <MapPin className="size-5 shrink-0 text-primary" aria-hidden />
        <span className="truncate">{value.label}</span>
      </DialogTrigger>
      <DialogContent title="Chọn vị trí">
        <Button
          className="w-full"
          pending={busy === "gps"}
          onClick={() => run("gps", async () => setDraft(await locateMe()))}
        >
          {busy !== "gps" && <LocateFixed />} Dùng vị trí hiện tại
        </Button>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation(); // hộp thoại có thể nằm trong một form khác
            if (query.trim()) void run("search", async () => setResults(await geocode(query.trim())));
          }}
        >
          <Input
            aria-label="Địa chỉ"
            placeholder="Ví dụ: 12 Lê Lợi, Bến Thành"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Button
            type="submit"
            variant="outline"
            size="icon"
            className="size-12"
            aria-label="Tìm địa chỉ"
            pending={busy === "search"}
          >
            {busy !== "search" && <Search />}
          </Button>
        </form>
        {results?.length === 0 ? (
          <p className="mt-3 text-muted">
            Không tìm thấy địa chỉ này. Thử tên đường kèm phường, hoặc ghim trên bản đồ.
          </p>
        ) : (
          <ul className="mt-3 flex max-h-32 flex-wrap gap-2 overflow-y-auto p-0.5">
            {choices.map((c) => (
              <li key={`${c.lat},${c.lng}`}>
                <button
                  type="button"
                  aria-pressed={draft.lat === c.lat && draft.lng === c.lng}
                  onClick={() => setDraft(c)}
                  className="rounded-lg bg-mist px-3 py-2 text-left text-sm font-medium hover:bg-line aria-pressed:bg-primary aria-pressed:text-white"
                >
                  {results ? c.label : c.label.split(", ")[0]}
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4 h-52 overflow-hidden rounded-lg">
          <LocationPicker value={draft} onChange={(p) => setDraft(pinned(p))} />
        </div>
        <p className="mt-2 text-sm text-muted">Bấm lên bản đồ hoặc kéo ghim để chỉnh cho đúng.</p>
        <p className="mt-3 font-semibold" aria-live="polite">
          {draft.label}
        </p>
        <Button
          size="lg"
          className="mt-3 w-full"
          onClick={() => {
            onChange(draft);
            setOpen(false);
          }}
        >
          Chọn vị trí này
        </Button>
      </DialogContent>
    </Dialog>
  );
}
