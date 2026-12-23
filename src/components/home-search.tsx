"use client";
import { Search, Siren } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLocation } from "@/lib/location";
import type { Category } from "@/lib/types";
import { PlaceField } from "./place-field";
import { Button } from "./ui/button";
import { Select } from "./ui/field";

export function HomeSearch({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const { place, setPlace } = useLocation();
  const [category, setCategory] = useState("");
  return (
    <>
      {/* action và name giúp form chạy được cả khi JavaScript chưa nạp xong trên mạng chậm */}
      <form
        action="/tim-kiem"
        className="mt-6 grid gap-3 rounded-lg bg-white p-3 text-foreground sm:grid-cols-2 sm:p-4"
        onSubmit={(e) => {
          e.preventDefault();
          const q = new URLSearchParams({ lat: String(place.lat), lng: String(place.lng), r: "5" });
          if (category) q.set("category", category);
          router.push(`/tim-kiem?${q}`);
        }}
      >
        <Select name="category" aria-label="Cần thợ gì" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Mọi loại thợ</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </Select>
        <PlaceField value={place} onChange={setPlace} />
        <Button type="submit" variant="sign" size="lg" className="sm:col-span-2">
          <Search /> Tìm thợ
        </Button>
      </form>
      <Button asChild variant="urgent" size="lg" className="mt-3 w-full border-2 border-white">
        <Link href="/yeu-cau/moi">
          <Siren /> Cần gấp, gọi thợ tới ngay
        </Link>
      </Button>
    </>
  );
}
