import {
  BadgeCheck,
  ChevronRight,
  LayoutGrid,
  MessageCircleMore,
  Phone,
  ShieldCheck,
  Siren,
  Tag,
  Zap,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { NearbyPartners, PopularServices } from "@/components/home-lists";
import { HomeSearch } from "@/components/home-search";
import { api } from "@/lib/api-client";
import { lookOf } from "@/lib/categories";
import { HOTLINE } from "@/lib/config";
import { ssr } from "@/lib/server-api";
import { cn } from "@/lib/utils";
import hero from "../../../public/images/hero.webp";

export const revalidate = 300;

const PROMISES = [
  [Zap, "Báo giá trực tiếp", "ngay khi thợ gửi", "fill-[#ffb020] text-[#ffb020]"],
  [BadgeCheck, "Thợ được duyệt", "hồ sơ trước khi nhận việc", "text-white/90"],
  [Tag, "Biết giá trước,", "đồng ý mới làm", "text-white/90"],
] as const;

/** Năm nghề đứng đầu thanh danh mục; các nghề còn lại nằm trong mục Khác. */
const FEATURED = ["sua-khoa", "va-xe", "cuu-ho-o-to", "sua-dien", "sua-nuoc"];

export default async function HomePage() {
  const [categories = [], listings] = await Promise.all([
    ssr(() => api.get("/categories")),
    ssr(() => api.get("/listings", { query: {} })),
  ]);
  const featured = FEATURED.flatMap((slug) => categories.find((c) => c.slug === slug) ?? []);
  const bar = [
    { href: "/yeu-cau/moi", name: "Cần gấp", sub: "Gọi thợ tới ngay", icon: Siren, urgent: true },
    ...featured.map((c) => ({ href: `/danh-muc/${c.slug}`, name: c.name, ...lookOf(c.slug), urgent: false })),
    { href: "/tim-kiem", name: "Khác", sub: "Mọi loại thợ", icon: LayoutGrid, urgent: false },
  ];

  return (
    <>
      <section className="on-dark relative isolate overflow-hidden bg-[#0f0b0a] text-white">
        <div className="absolute inset-y-0 right-0 -z-10 w-full opacity-35 md:w-[62%] md:opacity-100 xl:w-[55%]">
          <Image
            src={hero}
            alt=""
            fill
            priority
            sizes="(min-width: 768px) 62vw, 100vw"
            className="object-cover object-[60%_30%]"
          />
          <div className="absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-[#0f0b0a] to-transparent" />
        </div>
        <div className="page pt-10 pb-24 lg:pt-10 lg:pb-20">
          <div className="lg:pl-12">
            <h1 className="display text-[2.35rem] sm:text-6xl lg:text-[4rem]">
              Dịch vụ khẩn cấp
              <br />
              <em className="text-[#ff3b33] [font-family:var(--font-italic)]">Ngay</em> khi bạn cần
            </h1>
            <p className="mt-4 max-w-[46ch] text-lg text-white/90">
              Kết nối nhanh với thợ quanh bạn, biết giá và thời gian tới nơi trước khi chọn.
            </p>
            <HomeSearch categories={categories} />
            <ul className="mt-6 flex flex-col gap-4 sm:flex-row sm:gap-0 sm:divide-x sm:divide-white/25">
              {PROMISES.map(([Icon, a, b, tone]) => (
                <li key={a} className="flex items-center gap-3 text-sm sm:px-6 sm:first:pl-0">
                  <Icon aria-hidden className={cn("size-7 shrink-0", tone)} />
                  <span className="leading-snug">
                    {a}
                    <br />
                    {b}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="page relative -mt-13">
        <nav
          aria-label="Danh mục"
          className="overflow-x-auto rounded-2xl border border-line bg-white p-2.5 shadow-card"
        >
          <ul className="flex min-w-max gap-1 xl:min-w-0">
            {bar.map(({ href, name, sub, icon: Icon, urgent }) => (
              <li key={href} className="flex-1">
                <Link
                  href={href}
                  className={cn(
                    "flex h-18 items-center justify-center gap-3.5 rounded-xl px-4 whitespace-nowrap hover:bg-mist",
                    urgent && "bg-[#fbdada] text-primary-dark hover:bg-[#f8caca]",
                  )}
                >
                  <Icon aria-hidden className={cn("size-8", urgent && "text-primary")} strokeWidth={2} />
                  <span className="leading-snug">
                    <span className="block font-semibold">{name}</span>
                    <span className={cn("block text-sm", !urgent && "text-muted")}>{sub}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="page grid gap-x-7 gap-y-8 py-8 lg:grid-cols-[minmax(0,1fr)_23.5rem]">
        <PopularServices initial={listings} />
        <aside
          aria-labelledby="ho-tro-ngay"
          className="on-dark flex flex-col justify-center rounded-2xl bg-linear-to-br from-[#d81616] via-[#a01010] to-[#3c0808] p-7 text-white"
        >
          <div className="flex items-center gap-4">
            <Zap aria-hidden className="size-14 shrink-0 fill-[#ffb020] text-[#ffb020]" />
            <div>
              <h2 id="ho-tro-ngay" className="text-2xl font-bold">
                Cần hỗ trợ ngay?
              </h2>
              <p className="text-white/90">
                {HOTLINE ? "Gọi để được tư vấn nhanh" : "Đăng một lần, thợ gần bạn báo giá"}
              </p>
            </div>
          </div>
          <a
            href={HOTLINE ? `tel:${HOTLINE.replace(/\s/g, "")}` : "/yeu-cau/moi"}
            className="mt-6 flex min-h-14 items-center justify-center gap-3 rounded-full border border-white/60 bg-primary px-5 text-xl font-bold hover:bg-primary-dark"
          >
            {HOTLINE ? <Phone aria-hidden className="size-6 fill-current" /> : <Siren aria-hidden className="size-6" />}
            {HOTLINE || "Đăng yêu cầu gấp"}
          </a>
          <p className="my-4 flex items-center gap-3 text-sm before:h-px before:flex-1 before:bg-white/40 after:h-px after:flex-1 after:bg-white/40">
            Hoặc nhắn tin trực tiếp
          </p>
          <Link
            href="/tin-nhan"
            className="mx-auto flex min-h-11 items-center gap-2 rounded-full bg-white px-8 font-semibold text-foreground hover:bg-notice"
          >
            <MessageCircleMore aria-hidden className="size-5" /> Chat ngay
          </Link>
        </aside>

        <NearbyPartners />
        <Link
          href="/ve-chung-toi"
          className="flex items-center gap-4 self-end rounded-2xl bg-[#e9e9f4] p-5 hover:bg-[#e0e0ee]"
        >
          <ShieldCheck aria-hidden className="size-11 shrink-0" strokeWidth={1.6} />
          <span className="flex-1">
            <span className="block font-semibold">An tâm hơn với CứuNhanh</span>
            <span className="mt-0.5 block text-sm text-muted">
              Thợ được duyệt hồ sơ. Chỉ khách đã dùng dịch vụ mới được đánh giá.
            </span>
          </span>
          <ChevronRight aria-hidden className="size-9 shrink-0 rounded-full bg-white p-2" />
        </Link>
      </div>

      <section className="page pb-12">
        <div className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-line bg-white px-6 py-7 md:flex-row md:items-center md:px-9">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Bạn là thợ?</h2>
            <p className="mt-1 text-muted">
              Bật trực khi rảnh, nhận việc quanh mình. Chỉ trả phí khi mở liên hệ của khách.
            </p>
          </div>
          <Link
            href="/tho/ho-so"
            className="flex min-h-12 items-center rounded-full bg-foreground px-6 font-semibold text-white hover:bg-[#30303f]"
          >
            Đăng ký làm thợ
          </Link>
        </div>
      </section>
    </>
  );
}
