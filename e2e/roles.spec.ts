import { expect, login, test } from "./helpers";

test("thợ: tắt trực, nạp ví, đăng tin", async ({ page }) => {
  await login(page, "Thợ", "/tho/bang-dieu-khien");
  const duty = page.getByRole("switch", { name: "Bật trực" });
  await expect(duty).toBeChecked();
  await duty.click();
  await expect(duty).not.toBeChecked();

  await page.goto("/tho/vi");
  await expect(page.getByTestId("balance")).toHaveText("90.000 ₫");
  await page.getByRole("button", { name: "200.000 ₫" }).click();
  await page.getByRole("button", { name: "Nạp tiền" }).click();
  await expect(page.getByTestId("balance")).toHaveText("290.000 ₫");

  await page.goto("/tho/tin-dich-vu");
  await page.getByRole("button", { name: "Đăng tin mới" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Tiêu đề").fill("Thay săm xe đạp điện");
  await dialog.getByLabel("Nghề").selectOption("va-xe");
  await dialog.getByLabel("Giá thấp nhất (₫)").fill("50000");
  await dialog.getByLabel("Giá cao nhất (₫)").fill("120000");
  await dialog.getByLabel("Mô tả").fill("Thay săm tận nơi, có sẵn săm các cỡ thông dụng.");
  await dialog.getByRole("button", { name: "Đăng tin" }).click();
  await page.getByRole("link", { name: /Thay săm xe đạp điện/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Thay săm xe đạp điện" })).toBeVisible();
});

test("khách đăng ký làm thợ và gửi hồ sơ", async ({ page }) => {
  await login(page, "Khách hàng", "/tho/ho-so");
  await page.getByLabel("Tên hiển thị").fill("Ngọc Anh Sửa Khoá");
  await page.getByLabel("Giới thiệu").fill("Làm khoá 5 năm, nhận cả buổi tối.");
  await page.getByRole("checkbox", { name: "Sửa khoá" }).check();
  await page.getByRole("button", { name: "Gửi hồ sơ" }).click();
  await expect(page).toHaveURL(/bang-dieu-khien/);
  await expect(page.getByText(/Hồ sơ đang chờ duyệt/)).toBeVisible();
});

test("admin duyệt thợ và xử lý báo cáo", async ({ page }) => {
  await login(page, "Quản trị", "/admin/tho-cho-duyet");
  const approve = page.getByRole("button", { name: /^Duyệt / });
  await expect(approve).toHaveCount(3);
  await approve.first().click();
  await expect(approve).toHaveCount(2);
  await page.goto("/admin/bao-cao");
  await page
    .getByRole("button", { name: /^Tạm khoá/ })
    .first()
    .click();
  await page.getByRole("dialog").getByRole("button", { name: "Tạm khoá thợ" }).click();
  await expect(page.getByRole("heading", { name: "Chưa xử lý (1)" })).toBeVisible();
});
