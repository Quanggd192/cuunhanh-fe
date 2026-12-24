import { expect, login, test } from "./helpers";

test("đăng yêu cầu, thợ ở tab khác báo giá, khách chọn và đánh giá", async ({ context, page }) => {
  const worker = await context.newPage();
  await login(worker, "Thợ", "/tho/yeu-cau-gan-day");
  await expect(worker.getByRole("button", { name: /Mở khoá liên hệ/ }).first()).toBeVisible();

  await login(page, "Khách hàng", "/yeu-cau/moi");
  await page.getByRole("button", { name: "Đăng yêu cầu", exact: true }).click();
  await expect(page.getByText("Chọn loại thợ bạn cần")).toBeVisible();
  await page.locator("label").filter({ hasText: "Vá xe" }).click();
  const text = `Xe cán đinh, xẹp bánh sau ${Date.now()}`;
  await page.getByLabel("Chuyện gì đang xảy ra?").fill(text);
  await page.getByRole("button", { name: "Đăng yêu cầu", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: text })).toBeVisible();

  // Yêu cầu tự hiện ở tab thợ, không tải lại trang.
  const item = worker.getByRole("listitem").filter({ hasText: text });
  await item.getByRole("button", { name: /Mở khoá liên hệ/ }).click();
  await expect(item.getByRole("link", { name: /0900000001/ })).toBeVisible();
  await item.getByLabel("Giá trọn gói (₫)").fill("75.000");
  await item.getByLabel("Tới nơi sau (phút)").fill("12");
  await item.getByRole("button", { name: "Gửi báo giá" }).click();
  await expect(item.getByText("Đang chờ khách chọn")).toBeVisible();

  // Báo giá tự đổ về phía khách.
  await expect(page.getByText("75.000 ₫")).toBeVisible();
  await page.getByRole("button", { name: "Chọn Nguyễn Văn Tâm" }).click();
  await expect(page.getByRole("heading", { name: "Nguyễn Văn Tâm đang tới" })).toBeVisible();
  await expect(item.getByText("Khách đã chọn bạn")).toBeVisible();

  await page.getByRole("button", { name: "Việc đã xong" }).click();
  await page.getByRole("button", { name: "Xác nhận đã xong" }).click();
  await page.getByRole("link", { name: "Đánh giá thợ" }).click();
  await page.getByText("5 sao").click({ force: true });
  await page.getByLabel("Nhận xét").fill("Tới nhanh, đúng giá");
  await page.getByRole("button", { name: "Gửi đánh giá" }).click();
  await expect(page).toHaveURL(/\/tho\/p1$/);
  await expect(page.getByText("Tới nhanh, đúng giá")).toBeVisible();
});

test("thợ mẫu tự báo giá khi chỉ mở một tab", async ({ page }) => {
  await login(page, "Khách hàng", "/yeu-cau/moi");
  await page.locator("label").filter({ hasText: "Sửa khoá" }).click();
  await page.getByLabel("Chuyện gì đang xảy ra?").fill("Quên chìa trong nhà, cửa gỗ");
  await page.getByLabel("Báo cho thợ trong bán kính").selectOption("20");
  await page.getByRole("button", { name: "Đăng yêu cầu", exact: true }).click();
  await expect(page.getByRole("button", { name: /^Chọn / }).first()).toBeVisible({ timeout: 15_000 });
});
