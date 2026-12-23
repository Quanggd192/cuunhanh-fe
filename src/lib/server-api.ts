import "server-only";
import { notFound } from "next/navigation";
import { ApiError } from "./api-client";
import { IS_MOCK } from "./config";

/**
 * Lấy dữ liệu cho SSR. BE trả 404 thì ra trang 404; lỗi khác thì bỏ qua để trình duyệt tự thử lại.
 * Bản giả lập: dữ liệu mới tạo chỉ có trong trình duyệt nên không kết luận 404 ở server.
 */
export async function ssr<T>(run: () => Promise<T>): Promise<T | undefined> {
  try {
    return await run();
  } catch (e) {
    if (!IS_MOCK && e instanceof ApiError && e.status === 404) notFound();
    return undefined;
  }
}
