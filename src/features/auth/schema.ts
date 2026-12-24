import { z } from "zod";

export const phoneSchema = z.object({
  phone: z
    .string()
    .transform((s) => s.replace(/[\s.-]/g, "").replace(/^\+84/, "0"))
    .pipe(z.string().regex(/^0\d{9}$/, "Nhập 10 chữ số, bắt đầu bằng 0")),
});
export const codeSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Mã gồm 6 chữ số"),
});
