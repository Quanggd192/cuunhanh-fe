import Link from "next/link";
import { HomeSearch } from "@/components/home-search";
import { NearbyOnDuty } from "@/components/nearby-on-duty";
import { SignBoard } from "@/components/sign-board";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { ssr } from "@/lib/server-api";
import { cn } from "@/lib/utils";

export const revalidate = 300;

const STEPS = [
  ["Đăng một lần", "Chọn việc, tả ngắn gọn, ghim vị trí. Mất chưa tới một phút."],
  ["Thợ gần bạn báo giá", "Giá và thời gian tới nơi hiện lên ngay khi thợ gửi, không cần tải lại trang."],
  ["Chọn thợ và nhắn tin", "Bạn chốt giá trước khi thợ xuất phát, rồi trao đổi thẳng trong khung chat."],
];

export default async function HomePage() {
  const categories = (await ssr(() => api.get("/categories"))) ?? [];
  return (
    <>
      <section className="on-blue bg-primary text-white">
        <div className="page grid gap-8 py-8 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-14 lg:py-14">
          <div>
            <h1 className="sign-type text-[2rem]/[1.25] sm:text-5xl/[1.25]">Hỏng giữa đường, có thợ gần bạn</h1>
            <p className="mt-3 max-w-[46ch] text-lg">
              Xem thợ quanh bạn trên bản đồ. Việc gấp thì đăng một lần, thợ gần đó gửi báo giá ngay.
            </p>
            <HomeSearch categories={categories} />
          </div>
          {/* Dãy biển hiệu: mỗi nghề một biển, kích cỡ so le như mặt phố */}
          <nav aria-label="Các nghề" className="grid grid-cols-2 gap-2.5 sm:grid-cols-6 sm:gap-3">
            {categories.map((c, i) => (
              <Link
                key={c.slug}
                href={`/danh-muc/${c.slug}`}
                className={cn(
                  "h-20 rounded-sm sm:h-24 lg:h-28",
                  [
                    "sm:col-span-4",
                    "sm:col-span-2",
                    "sm:col-span-3",
                    "sm:col-span-3",
                    "sm:col-span-2",
                    "sm:col-span-4",
                    "sm:col-span-4",
                    "sm:col-span-2",
                  ][i % 8],
                )}
              >
                <SignBoard slug={c.slug} name={c.name} className="size-full transition-[filter] hover:brightness-110" />
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <NearbyOnDuty />

      <section className="bg-mist">
        <div className="page py-12 lg:py-16">
          <h2 className="sign-type text-2xl text-primary sm:text-3xl">Khi cần gấp</h2>
          <ol className="mt-6 grid gap-6 md:grid-cols-3 md:gap-10">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="flex gap-4">
                <span aria-hidden className="sign-type text-4xl text-urgent">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="mt-1 text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <Button asChild variant="urgent" size="lg" className="mt-8">
            <Link href="/yeu-cau/moi">Đăng yêu cầu gấp</Link>
          </Button>
        </div>
      </section>

      <section className="bg-sign">
        <div className="page flex flex-col items-start justify-between gap-5 py-10 md:flex-row md:items-center">
          <div>
            <h2 className="sign-type text-2xl sm:text-3xl">Bạn là thợ?</h2>
            <p className="mt-1 max-w-prose">
              Bật trực khi rảnh, nhận việc quanh mình. Chỉ trả phí khi mở liên hệ của khách.
            </p>
          </div>
          <Button asChild size="lg">
            <Link href="/tho/ho-so">Đăng ký làm thợ</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
