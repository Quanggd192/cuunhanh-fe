import { z } from "zod";
import { parseVnd } from "@/lib/format";

const money = z.string().transform(parseVnd);

export const listingSchema = z
  .object({
    title: z.string().trim().min(8, "Tiêu đề cần ít nhất 8 ký tự").max(100, "Tối đa 100 ký tự"),
    category: z.string().min(1, "Chọn một nghề"),
    description: z.string().trim().min(20, "Mô tả ít nhất 20 ký tự").max(3000, "Tối đa 3.000 ký tự"),
    priceFrom: money.refine((s) => s !== "" && s !== "0", "Nhập giá thấp nhất"),
    priceTo: money.refine((s) => s !== "" && s !== "0", "Nhập giá cao nhất"),
    travelFee: money.transform((s) => s || "0"),
    images: z.array(z.string()).max(4),
  })
  .refine((v) => !v.priceFrom || !v.priceTo || BigInt(v.priceTo) >= BigInt(v.priceFrom), {
    path: ["priceTo"],
    message: "Giá cao nhất phải bằng hoặc hơn giá thấp nhất",
  });

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Nhập tên của bạn").max(60, "Tối đa 60 ký tự"),
  bio: z.string().trim().min(20, "Giới thiệu ít nhất 20 ký tự").max(500, "Tối đa 500 ký tự"),
  categories: z.array(z.string()).min(1, "Chọn ít nhất một nghề"),
  place: z.object({ lat: z.number(), lng: z.number(), label: z.string() }),
  radiusKm: z.number().min(1).max(20),
  documents: z.array(z.string()).max(4),
});
