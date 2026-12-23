"use client";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { useSignOut } from "@/features/auth/queries";
import { useConversations } from "@/features/chat/queries";
import { errorMessage } from "@/lib/api-client";
import { homeFor, useSession } from "@/lib/session";
import { Button } from "./ui/button";

export function UnreadBadge() {
  const { data } = useConversations();
  const n = data?.reduce((sum, c) => sum + c.unread, 0) ?? 0;
  return n ? (
    <span className="rounded-full bg-urgent px-1.5 py-0.5 text-xs leading-none font-bold text-white">
      {n}
      <span className="sr-only"> tin chưa đọc</span>
    </span>
  ) : null;
}

const isCurrent = (href: string, pathname: string) =>
  pathname.startsWith(href) ||
  (href === "/tho/bang-dieu-khien" && /^\/tho\/(yeu-cau-gan-day|tin-dich-vu|vi|ho-so)$/.test(pathname));

export function SiteHeader() {
  const { status, user } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const signOut = useSignOut();
  const role = user?.role;

  const links =
    role === "admin"
      ? [
          ["/admin/tho-cho-duyet", "Thợ chờ duyệt"],
          ["/admin/bao-cao", "Báo cáo"],
        ]
      : [
          ["/tim-kiem", "Tìm thợ"],
          ...(role === "provider" ? [["/tho/bang-dieu-khien", "Khu vực thợ"]] : []),
          ...(user
            ? [
                ["/yeu-cau", "Yêu cầu của tôi"],
                ["/tin-nhan", "Tin nhắn"],
              ]
            : []),
        ];

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="page flex h-16 items-center gap-4">
        <Link href={user ? homeFor(user) : "/"} className="sign-type rounded-sm text-xl text-primary sm:text-2xl">
          CứuNhanh
        </Link>
        <nav aria-label="Chính" className="ml-4 hidden items-center gap-1 md:flex">
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={isCurrent(href, pathname) ? "page" : undefined}
              className="flex items-center gap-1.5 rounded-lg px-3 py-2.5 font-medium hover:bg-mist aria-[current]:font-bold aria-[current]:text-primary"
            >
              {label}
              {href === "/tin-nhan" && <UnreadBadge />}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {role !== "admin" && role !== "provider" && (
            <Button asChild variant="urgent" className="hidden md:inline-flex">
              <Link href="/yeu-cau/moi">Cần gấp</Link>
            </Button>
          )}
          {user ? (
            <>
              <span className="hidden max-w-40 truncate font-medium sm:block">{user.name}</span>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Đăng xuất"
                title="Đăng xuất"
                pending={signOut.isPending}
                onClick={() =>
                  signOut.mutate(undefined, {
                    onSuccess: () => router.push("/"),
                    onError: (e) => toast.error(errorMessage(e)),
                  })
                }
              >
                {!signOut.isPending && <LogOut />}
              </Button>
            </>
          ) : (
            status === "guest" && (
              <Button asChild variant="outline">
                <Link href="/dang-nhap">Đăng nhập</Link>
              </Button>
            )
          )}
        </div>
      </div>
    </header>
  );
}
