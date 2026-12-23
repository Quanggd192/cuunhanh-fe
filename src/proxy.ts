import { type NextRequest, NextResponse } from "next/server";
import { SESSION_HINT_COOKIE } from "@/lib/config";

/** Chỉ kiểm tra có phiên hay không. Quyền theo vai trò do BE và RoleGate xử lý. */
export function proxy(req: NextRequest) {
  if (req.cookies.get(SESSION_HINT_COOKIE)?.value) return NextResponse.next();
  const url = new URL("/dang-nhap", req.url);
  url.searchParams.set("next", req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.redirect(url);
}

// Bỏ qua prefetch: nếu chuyển hướng cả prefetch, router sẽ nhớ "trang này dẫn về đăng nhập"
// và vẫn đẩy về đó sau khi đã đăng nhập. RoleGate vẫn chặn khách ở trình duyệt.
// Next yêu cầu matcher là hằng số tĩnh nên phải viết lặp lại.
export const config = {
  matcher: [
    { source: "/yeu-cau/:path*", missing: [{ type: "header", key: "next-router-prefetch" }] },
    { source: "/tin-nhan/:path*", missing: [{ type: "header", key: "next-router-prefetch" }] },
    { source: "/danh-gia/:path*", missing: [{ type: "header", key: "next-router-prefetch" }] },
    { source: "/admin/:path*", missing: [{ type: "header", key: "next-router-prefetch" }] },
    {
      source: "/tho/(bang-dieu-khien|yeu-cau-gan-day|tin-dich-vu|vi|ho-so)",
      missing: [{ type: "header", key: "next-router-prefetch" }],
    },
  ],
};
