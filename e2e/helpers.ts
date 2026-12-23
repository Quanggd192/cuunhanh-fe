import { type Page, test as base } from "@playwright/test";

/** Không tải bản đồ nền từ mạng để test ổn định; ghim và cụm vẫn được dựng. */
export const test = base.extend({
  context: async ({ context }, provide) => {
    await context.route(/openfreemap\.org/, (route) =>
      route.fulfill({ json: { version: 8, sources: {}, layers: [] } }),
    );
    await provide(context);
  },
});
export { expect } from "@playwright/test";

export async function login(page: Page, role: "Khách hàng" | "Thợ" | "Quản trị", next = "/tin-nhan") {
  await page.goto(`/dang-nhap?next=${encodeURIComponent(next)}`);
  await page.getByRole("button", { name: new RegExp(`^${role} `) }).click();
  await page.getByLabel("Mã OTP").fill("123456");
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await page.waitForURL((url) => url.pathname === next);
}
