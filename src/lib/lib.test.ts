import { describe, expect, it } from "vitest";
import { offerSchema } from "@/features/requests/schema";
import { listingSchema } from "@/features/provider/schema";
import { phoneSchema } from "@/features/auth/schema";
import { guessCategory } from "./categories";
import { formatCountdown, formatDistance, formatPriceRange, formatVnd, parseVnd } from "./format";
import { circleBounds, circlePolygon, distanceMeters } from "./geo";
import { safeNextPath } from "./utils";

describe("tiền", () => {
  it("không mất chính xác với số lớn hơn Number.MAX_SAFE_INTEGER", () => {
    expect(formatVnd("9007199254740993")).toBe("9.007.199.254.740.993 ₫");
  });
  it("đọc lại đúng số người dùng gõ", () => {
    expect(parseVnd("1.250.000 đ")).toBe("1250000");
    expect(parseVnd("007")).toBe("7");
    expect(parseVnd("abc")).toBe("");
  });
  it("gộp khoảng giá khi hai đầu bằng nhau", () => {
    expect(formatPriceRange("50000", "50000")).toBe("50.000 ₫");
    expect(formatPriceRange("50000", "90000")).toBe("50.000 đến 90.000 ₫");
  });
});

describe("toạ độ", () => {
  const benThanh = { lat: 10.7725, lng: 106.698 };
  it("một độ vĩ dài khoảng 111,2 km", () => {
    expect(distanceMeters({ lat: 10, lng: 106 }, { lat: 11, lng: 106 })).toBeCloseTo(111195, -2);
  });
  it("vòng bán kính viết [lng, lat], khép kín và đúng bán kính", () => {
    const f = circlePolygon(benThanh, 5);
    const ring = (f.geometry as GeoJSON.Polygon).coordinates[0];
    expect(ring[0]).toEqual(ring.at(-1));
    for (const [lng, lat] of ring) {
      expect(Math.abs(distanceMeters(benThanh, { lat, lng }) - 5000)).toBeLessThan(25);
    }
    expect(circleBounds(benThanh, 5)[0][0]).toBeGreaterThan(100);
  });
  it("định dạng khoảng cách và đếm ngược", () => {
    expect(formatDistance(340)).toBe("350 m");
    expect(formatDistance(2340)).toBe("2,3 km");
    expect(formatCountdown(61_000)).toBe("1:01");
    expect(formatCountdown(-5)).toBe("0:00");
  });
});

describe("form", () => {
  it("báo giá giữ tiền ở dạng chuỗi", () => {
    expect(offerSchema.parse({ price: "150.000", etaMinutes: "15", note: "" })).toEqual({
      price: "150000",
      etaMinutes: 15,
      note: "",
    });
    expect(offerSchema.safeParse({ price: "", etaMinutes: "", note: "" }).success).toBe(false);
  });
  it("giá cao nhất không được thấp hơn giá thấp nhất", () => {
    const base = { title: "Vá xe tận nơi", category: "va-xe", description: "x".repeat(20), travelFee: "", images: [] };
    expect(listingSchema.safeParse({ ...base, priceFrom: "90000", priceTo: "100000" }).success).toBe(true);
    expect(listingSchema.safeParse({ ...base, priceFrom: "90000", priceTo: "50000" }).success).toBe(false);
  });
  it("chuẩn hoá số điện thoại", () => {
    expect(phoneSchema.parse({ phone: "+84 900 000 001" }).phone).toBe("0900000001");
    expect(phoneSchema.safeParse({ phone: "12345" }).success).toBe(false);
  });
});

it("chỉ quay lại đường dẫn nội bộ sau đăng nhập", () => {
  expect(safeNextPath("/yeu-cau/moi?category=va-xe", "/")).toBe("/yeu-cau/moi?category=va-xe");
  for (const bad of ["//evil.com", "/\\evil.com", "https://evil.com", null, ""])
    expect(safeNextPath(bad, "/")).toBe("/");
});

it("đoán đúng nghề từ câu nói thường ngày", () => {
  const all = [
    ["va-xe", "Vá xe"],
    ["sua-khoa", "Sửa khoá"],
    ["thong-cong", "Thông cống"],
    ["sua-dien", "Sửa điện"],
    ["sua-nuoc", "Sửa nước"],
    ["may-lanh", "Máy lạnh"],
    ["cuu-ho-o-to", "Cứu hộ ô tô"],
    ["cua-cuon", "Cửa cuốn"],
  ].map(([slug, name]) => ({ slug, name }));
  const guess = (text: string) => guessCategory(text, all);
  expect(guess("Sửa khóa")).toBe("sua-khoa");
  expect(guess("quen chia khoa trong nha")).toBe("sua-khoa");
  expect(guess("điều hoà không mát")).toBe("may-lanh");
  expect(guess("ô tô hết ắc quy")).toBe("cuu-ho-o-to");
  expect(guess("sửa điện thoại")).toBeUndefined();
  expect(guess("")).toBeUndefined();
});
