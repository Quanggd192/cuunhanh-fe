"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCategories } from "@/features/catalog/queries";
import { Logo } from "./logo";

const PROVIDER_AREA = /^\/tho\/(bang-dieu-khien|yeu-cau-gan-day|tin-dich-vu|vi|ho-so)$/;

/** Chân trang, chỉ ở các trang công khai dạng cuộn. */
export function SiteFooter() {
  const pathname = usePathname();
  const { data: categories } = useCategories();
  if (!/^\/($|ve-chung-toi|ho-tro|da-luu|danh-muc\/|dich-vu\/|tho\/)/.test(pathname) || PROVIDER_AREA.test(pathname))
    return null;
  const link = "inline-block py-1.5 text-muted hover:text-primary";
  return (
    <footer className="border-t border-line bg-white">
      <div className="page grid gap-8 py-12 md:grid-cols-[1.3fr_2fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-[34ch] text-muted">Tìm thợ gần bạn, biết giá trước khi thợ tới.</p>
        </div>
        <nav aria-label="Dịch vụ">
          <h2 className="mb-2 font-semibold">Dịch vụ</h2>
          <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
            {categories?.map((c) => (
              <li key={c.slug}>
                <Link href={`/danh-muc/${c.slug}`} className={link}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="CứuNhanh">
          <h2 className="mb-2 font-semibold">CứuNhanh</h2>
          <ul>
            <li>
              <Link href="/tim-kiem" className={link}>
                Tìm thợ trên bản đồ
              </Link>
            </li>
            <li>
              <Link href="/ve-chung-toi" className={link}>
                Về chúng tôi
              </Link>
            </li>
            <li>
              <Link href="/ho-tro" className={link}>
                Hỗ trợ
              </Link>
            </li>
            <li>
              <Link href="/tho/ho-so" className={link}>
                Đăng ký làm thợ
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
