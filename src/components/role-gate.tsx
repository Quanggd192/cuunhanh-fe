"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { homeFor, useSession } from "@/lib/session";
import type { Role } from "@/lib/types";
import { Button } from "./ui/button";
import { Empty, ListSkeleton } from "./ui/states";

/** Chỉ dựng nội dung khi đã có phiên đúng vai trò, nên query bên trong luôn có token. */
export function RoleGate({ roles, children }: { roles?: Role[]; children: ReactNode }) {
  const { status, user } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "guest") router.replace(`/dang-nhap?next=${encodeURIComponent(pathname)}`);
  }, [status, router, pathname]);

  if (!user)
    return (
      <div className="page py-8">
        <ListSkeleton />
      </div>
    );
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="page py-8">
        <Empty
          title="Trang này dành cho vai trò khác"
          action={
            <Button asChild>
              <Link href={homeFor(user)}>Về trang của bạn</Link>
            </Button>
          }
        >
          Bạn đang đăng nhập bằng tài khoản {user.name}. Đăng xuất rồi vào bằng tài khoản phù hợp để tiếp tục.
        </Empty>
      </div>
    );
  }
  return children;
}
