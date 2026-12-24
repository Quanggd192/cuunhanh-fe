import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TabBar } from "@/components/tab-bar";
import { AppProviders } from "@/features/providers";
import "./globals.css";

const body = Be_Vietnam_Pro({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-body",
});
const italic = Be_Vietnam_Pro({ weight: "700", style: "italic", subsets: ["vietnamese"], variable: "--font-italic" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "CứuNhanh: tìm thợ gần bạn, có cả việc gấp", template: "%s | CứuNhanh" },
  description:
    "Tìm thợ vá xe, sửa khoá, sửa điện nước, thông cống gần bạn trên bản đồ. Việc gấp thì đăng một lần, thợ quanh đó gửi báo giá ngay.",
};
export const viewport: Viewport = { themeColor: "#d81616" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className={`${body.variable} ${italic.variable}`}>
      <body className="flex min-h-dvh flex-col pb-20 md:pb-0">
        <a
          href="#noi-dung"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-notice focus:p-3"
        >
          Tới nội dung chính
        </a>
        <AppProviders>
          <SiteHeader />
          <main id="noi-dung" className="flex flex-1 flex-col">
            {children}
          </main>
          <SiteFooter />
          <TabBar />
        </AppProviders>
      </body>
    </html>
  );
}
