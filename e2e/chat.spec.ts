import { expect, login, test } from "./helpers";

test("nhắn tin hai chiều theo thời gian thực, có đã xem", async ({ context, page }) => {
  await login(page, "Khách hàng", "/tin-nhan/cv-old");
  const worker = await context.newPage();
  await login(worker, "Thợ", "/tin-nhan");

  const body = `Anh ghé tra dầu giúp em ${Date.now()}`;
  await page.getByRole("textbox", { name: "Tin nhắn" }).fill(body);
  await page.getByRole("button", { name: "Gửi" }).click();
  await expect(page.getByText(body).last()).toBeVisible();

  await worker.bringToFront();
  await worker.getByRole("link", { name: /Ngọc Anh/ }).click();
  await expect(worker.locator("ol").getByText(body)).toBeVisible();
  await expect(page.getByText(/, đã xem/)).toBeVisible();

  await worker.getByRole("textbox", { name: "Tin nhắn" }).fill("Chiều tôi ghé nhé");
  await worker.keyboard.press("Enter");
  await expect(page.locator("ol").getByText("Chiều tôi ghé nhé")).toHaveCount(1);
  await expect(worker.locator("ol").getByText("Chiều tôi ghé nhé")).toHaveCount(1);
});
