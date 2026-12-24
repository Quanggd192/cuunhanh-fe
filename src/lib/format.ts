const vnd = new Intl.NumberFormat("vi-VN");

/** Tiền từ BE là chuỗi bigint. Không bao giờ đi qua `number`. */
export function formatVnd(amount: string | bigint) {
  return `${vnd.format(BigInt(amount))} ₫`;
}

export function formatPriceRange(from: string, to: string) {
  return BigInt(from) === BigInt(to) ? formatVnd(from) : `${vnd.format(BigInt(from))} đến ${formatVnd(to)}`;
}

/** "250.000" hoặc "250000 đ" thành "250000"; rỗng nếu không có chữ số. */
export function parseVnd(input: string) {
  return input.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
}

export function formatDistance(meters: number) {
  if (meters < 1000) return `${Math.max(50, Math.round(meters / 50) * 50)} m`;
  return `${(meters / 1000).toFixed(1).replace(".", ",")} km`;
}

export function formatRelative(iso: string, now = Date.now()) {
  const minutes = Math.floor((now - Date.parse(iso)) / 60_000);
  if (minutes < 1) return "Vừa xong";
  if (minutes < 60) return `${minutes} phút trước`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} giờ trước`;
  if (minutes < 7 * 24 * 60) return `${Math.floor(minutes / 1440)} ngày trước`;
  return new Date(iso).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
}

export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
}

export function formatCountdown(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
