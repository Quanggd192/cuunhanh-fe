import { expect, test } from "./helpers";

test("tìm thợ theo nghề, lọc, xem hồ sơ", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Cần thợ gì").selectOption("va-xe");
  await page.getByRole("button", { name: "Tìm thợ", exact: true }).click();
  await expect(page).toHaveURL(/\/tim-kiem\?.*category=va-xe/);
  await expect(page.getByText(/\d+ thợ, gần nhất xếp trước/)).toBeVisible();
  const map = page.getByRole("region", { name: "Bản đồ thợ quanh bạn" });
  await expect(map.getByRole("button", { name: /cụm|đang trực/ }).first()).toBeVisible();

  await page.getByLabel("Bán kính").selectOption("20");
  await expect(page).toHaveURL(/r=20/);
  await page.getByRole("checkbox", { name: "Đang trực" }).click();
  await expect(page).toHaveURL(/onDuty=true/);
  await expect(page.getByText("Đang nghỉ")).toHaveCount(0);

  const first = page.locator("main li h3").first();
  const name = await first.innerText();
  await first.click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Đánh giá của khách" })).toBeVisible();
});

test("trang danh mục có sẵn nội dung trong HTML từ server", async ({ request }) => {
  const res = await request.get("/danh-muc/sua-khoa");
  expect(res.status()).toBe(200);
  expect(await res.text()).toContain("Mở khoá cửa nhà, khoá xe");
  expect((await request.get("/danh-muc/khong-co")).status()).toBe(404);
});

test("trang cần đăng nhập chuyển về đăng nhập", async ({ page }) => {
  await page.goto("/yeu-cau/moi?category=va-xe");
  await expect(page).toHaveURL(/dang-nhap\?next=%2Fyeu-cau%2Fmoi%3Fcategory%3Dva-xe/);
});

test("khách bấm Cần gấp từ trang chủ, đăng nhập xong tới đúng form", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle"); // để router kịp prefetch các trang cần đăng nhập
  await page.getByRole("link", { name: "Cần gấp, gọi thợ tới ngay" }).click();
  await page.getByRole("button", { name: /^Khách hàng / }).click();
  await page.getByLabel("Mã OTP").fill("123456");
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Đăng yêu cầu gấp" })).toBeVisible();
});
