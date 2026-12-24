"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/states";
import { useSession } from "@/lib/session";
import { useMyProvider } from "./queries";

const TABS = [
  ["/tho/bang-dieu-khien", "Bảng điều khiển"],
  ["/tho/yeu-cau-gan-day", "Yêu cầu gần bạn"],
  ["/tho/tin-dich-vu", "Tin dịch vụ"],
  ["/tho/vi", "Ví"],
  ["/tho/ho-so", "Hồ sơ"],
];

function StatusNotice() {
  const { data: p } = useMyProvider();
  if (!p || p.status === "approved") return null;
  const text = {
    pending: "Hồ sơ đang chờ duyệt. Bạn có thể soạn tin dịch vụ trước; khi được duyệt là bật trực được ngay.",
    rejected: `Hồ sơ chưa được duyệt${p.rejectReason ? `: ${p.rejectReason}` : ""}. Sửa rồi lưu lại hồ sơ để gửi duyệt lần nữa.`,
    suspended: "Tài khoản thợ đang bị tạm khoá sau khi có báo cáo vi phạm, nên chưa nhận việc được.",
  }[p.status];
  return (
    <p role="status" className="mb-6 rounded-lg bg-notice px-4 py-3 font-medium">
      {text}
    </p>
  );
}

export function ProviderNav({ children }: { children: ReactNode }) {
  const role = useSession((s) => s.user?.role);
  const pathname = usePathname();
  if (role !== "provider") {
    if (pathname === "/tho/ho-so") return children;
    return (
      <Empty
        title="Trang này dành cho thợ"
        action={
          <Button asChild>
            <Link href="/tho/ho-so">Đăng ký làm thợ</Link>
          </Button>
        }
      >
        Đăng ký hồ sơ để nhận việc quanh bạn.
      </Empty>
    );
  }
  return (
    <>
      <nav
        aria-label="Khu vực thợ"
        className="-mx-4 mb-6 flex overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0"
      >
        {TABS.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className="border-b-4 border-transparent px-3 py-3 font-semibold whitespace-nowrap text-muted hover:text-primary aria-[current]:border-primary aria-[current]:text-primary"
          >
            {label}
          </Link>
        ))}
      </nav>
      <StatusNotice />
      {children}
    </>
  );
}
