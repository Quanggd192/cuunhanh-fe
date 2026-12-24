"use client";
import {
  ClipboardList,
  Flag,
  House,
  type LucideIcon,
  MessageCircle,
  Power,
  Search,
  Siren,
  UserCheck,
  Wallet,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/utils";
import { UnreadBadge } from "./site-header";

type Tab = [href: string, label: string, icon: LucideIcon];
const CUSTOMER: Tab[] = [
  ["/", "Trang chủ", House],
  ["/tim-kiem", "Tìm thợ", Search],
  ["/yeu-cau/moi", "Cần gấp", Siren],
  ["/yeu-cau", "Yêu cầu", ClipboardList],
  ["/tin-nhan", "Tin nhắn", MessageCircle],
];
const PROVIDER: Tab[] = [
  ["/tho/bang-dieu-khien", "Trực", Power],
  ["/tho/yeu-cau-gan-day", "Việc gần", Siren],
  ["/tin-nhan", "Tin nhắn", MessageCircle],
  ["/tho/vi", "Ví", Wallet],
  ["/tho/ho-so", "Hồ sơ", Wrench],
];
const ADMIN: Tab[] = [
  ["/admin/tho-cho-duyet", "Thợ chờ duyệt", UserCheck],
  ["/admin/bao-cao", "Báo cáo", Flag],
];

/** Thanh điều hướng dưới đáy, chỉ trên điện thoại: thao tác được bằng một ngón cái. */
export function TabBar() {
  const role = useSession((s) => s.user?.role);
  const pathname = usePathname();
  const tabs = role === "provider" ? PROVIDER : role === "admin" ? ADMIN : CUSTOMER;
  const current = tabs
    .filter(([href]) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)))
    .sort((a, b) => b[0].length - a[0].length)[0]?.[0];
  // Trong khung chat, ô nhập tin nằm sát đáy.
  if (/^\/tin-nhan\/./.test(pathname)) return null;

  return (
    <nav
      aria-label="Điều hướng nhanh"
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {tabs.map(([href, label, Icon]) => {
        const urgent = href === "/yeu-cau/moi";
        return (
          <Link
            key={href}
            href={href}
            aria-current={href === current ? "page" : undefined}
            className={cn(
              "relative flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-xs font-semibold text-muted aria-[current]:text-primary",
              urgent && "text-urgent aria-[current]:text-urgent",
            )}
          >
            {urgent ? (
              <span className="-mt-6 flex size-13 items-center justify-center rounded-full border-4 border-white bg-urgent text-white">
                <Icon className="size-6" aria-hidden />
              </span>
            ) : (
              <Icon className="size-6" aria-hidden />
            )}
            {label}
            {href === "/tin-nhan" && (
              <span className="absolute top-1.5 left-1/2 ml-2">
                <UnreadBadge />
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
