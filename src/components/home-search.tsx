"use client";
import { ArrowRight, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { guessCategory } from "@/lib/categories";
import type { Category } from "@/lib/types";

export function HomeSearch({ categories }: { categories: Category[] }) {
  const router = useRouter();
  return (
    // action giúp form vẫn mở được trang tìm kiếm khi JavaScript chưa nạp xong trên mạng chậm
    <form
      role="search"
      action="/tim-kiem"
      className="mt-6 flex max-w-2xl items-center rounded-full bg-white p-1 text-foreground has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-primary"
      onSubmit={(e) => {
        e.preventDefault();
        const text = String(new FormData(e.currentTarget).get("q")).trim();
        const category = guessCategory(text, categories);
        if (text && !category) toast.info(`Chưa có nghề khớp với "${text}". Đang hiện mọi thợ gần bạn.`);
        router.push(category ? `/tim-kiem?category=${category}` : "/tim-kiem");
      }}
    >
      <Search aria-hidden className="ml-4 size-5 shrink-0 sm:size-6" />
      <input
        name="q"
        aria-label="Bạn cần dịch vụ gì?"
        list="nghe"
        autoComplete="off"
        placeholder="Bạn cần dịch vụ gì? (ví dụ: sửa khoá, vá xe...)"
        className="h-12 min-w-0 flex-1 bg-transparent px-3 text-base outline-none text-ellipsis placeholder:text-[#6b6d82]"
      />
      <datalist id="nghe">
        {categories.map((c) => (
          <option key={c.slug} value={c.name} />
        ))}
      </datalist>
      <button
        type="submit"
        className="flex h-12 shrink-0 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-white hover:bg-primary-dark sm:px-6"
      >
        Tìm kiếm <ArrowRight aria-hidden className="hidden size-5 sm:block" />
      </button>
    </form>
  );
}
