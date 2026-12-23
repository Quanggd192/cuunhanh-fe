import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Chỉ cho phép quay lại đường dẫn nội bộ, chặn open redirect (`//evil.com`, `/\evil.com`). */
export function safeNextPath(next: string | null | undefined, fallback: string) {
  return next && /^\/(?![/\\])/.test(next) ? next : fallback;
}
