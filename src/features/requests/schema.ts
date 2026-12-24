import { z } from "zod";
import { parseVnd } from "@/lib/format";

export const requestSchema = z.object({
  category: z.string().min(1, "Chọn loại thợ bạn cần"),
  description: z.string().trim().min(10, "Tả ít nhất 10 ký tự để thợ báo giá đúng").max(1000, "Tối đa 1.000 ký tự"),
  images: z.array(z.string()).max(4),
  place: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180), label: z.string().min(1) }),
  radiusKm: z.coerce.number<string | number>().min(1).max(20),
});

export const offerSchema = z.object({
  // Giữ tiền ở dạng chuỗi suốt đường đi, so sánh bằng BigInt.
  price: z
    .string()
    .transform(parseVnd)
    .refine((s) => s !== "" && BigInt(s) >= BigInt(10_000), "Nhập giá từ 10.000 ₫")
    .refine((s) => s === "" || BigInt(s) <= BigInt(100_000_000), "Giá tối đa 100.000.000 ₫"),
  etaMinutes: z.coerce
    .number<string | number>("Nhập số phút")
    .int("Nhập số phút tròn")
    .min(1, "Nhập số phút, ít nhất là 1")
    .max(600, "Tối đa 600 phút"),
  note: z.string().trim().max(300, "Tối đa 300 ký tự"),
});
