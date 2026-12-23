export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";
export const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || API_URL;
export const MAP_STYLE_URL = process.env.NEXT_PUBLIC_MAP_STYLE_URL || "https://tiles.openfreemap.org/styles/bright";

/** Chưa cấu hình BE thì chạy bằng API giả lập trong trình duyệt. */
export const IS_MOCK = !API_URL;

/** Cookie gợi ý "đang có phiên" cho proxy.ts. Không chứa bí mật; quyền thật do BE kiểm tra. */
export const SESSION_HINT_COOKIE = "cn_session";
