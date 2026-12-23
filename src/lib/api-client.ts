import type { paths } from "./api-types";
import { API_URL, IS_MOCK } from "./config";
import { useSession } from "./session";
import type { Session } from "./types";

/* ---------- Suy kiểu từ OpenAPI ---------- */
type Method = "get" | "post" | "put" | "patch" | "delete";
type PathsWith<M extends Method> = {
  [P in keyof paths]: paths[P][M] extends { responses: unknown } ? P : never;
}[keyof paths];
type Json<T> = T extends { content: { "application/json": infer J } } ? J : never;
type Ok<R> = R extends { 200: infer T } ? Json<T> : R extends { 201: infer T } ? Json<T> : undefined;
type Result<Op> = Op extends { responses: infer R } ? Ok<R> : never;
type Body<Op> = Op extends { requestBody?: infer B } ? Json<NonNullable<B>> : never;
type Query<Op> = Op extends { parameters: { query?: infer Q } } ? Q : never;
type ParamNames<P> = P extends `${string}{${infer N}}${infer Rest}` ? N | ParamNames<Rest> : never;
type Options<P, Op> = {
  signal?: AbortSignal;
} & ([ParamNames<P>] extends [never] ? { path?: undefined } : { path: Record<ParamNames<P>, string> }) &
  ([Body<Op>] extends [never] ? { body?: undefined } : { body: Body<Op> }) &
  (undefined extends Query<Op> ? { query?: Query<Op> } : { query: Query<Op> });

/* ---------- Lỗi ---------- */
const MESSAGES: Record<string, string> = {
  OTP_INVALID: "Mã OTP không đúng. Kiểm tra lại tin nhắn rồi nhập lại.",
  PHONE_INVALID: "Số điện thoại chưa đúng. Nhập 10 chữ số, bắt đầu bằng 0.",
  OFFER_EXISTS: "Bạn đã báo giá cho yêu cầu này rồi.",
  REQUEST_CLOSED: "Yêu cầu này đã đóng nên không thao tác được nữa.",
  PROVIDER_NOT_APPROVED: "Hồ sơ của bạn chưa được duyệt nên chưa thể nhận việc.",
  UNLOCK_REQUIRED: "Mở khoá liên hệ trước khi gửi báo giá.",
  "401": "Phiên đăng nhập đã hết. Hãy đăng nhập lại.",
  "402": "Ví không đủ tiền. Nạp thêm rồi thử lại.",
  "403": "Tài khoản này không có quyền làm việc đó.",
  "404": "Không tìm thấy nội dung này.",
  "409": "Dữ liệu bị trùng hoặc vừa được thay đổi. Tải lại trang rồi thử lại.",
  "422": "Thông tin chưa hợp lệ. Kiểm tra lại các ô đã nhập.",
  "429": "Bạn thao tác quá nhanh. Đợi một phút rồi thử lại.",
  "0": "Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.",
};

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code?: string,
  ) {
    super((code && MESSAGES[code]) || MESSAGES[String(status)] || "Máy chủ đang gặp lỗi. Thử lại sau ít phút.");
    this.name = "ApiError";
  }
}

export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : "Có lỗi xảy ra. Thử lại sau ít phút.");

/* ---------- Gửi request ---------- */
interface RawRequest {
  method: Method;
  url: string;
  query: URLSearchParams;
  body?: unknown;
  signal?: AbortSignal;
}

async function send(req: RawRequest): Promise<{ status: number; data: unknown }> {
  const token = useSession.getState().accessToken;
  if (IS_MOCK) {
    const { mockFetch } = await import("./mock/server");
    return mockFetch({ ...req, token });
  }
  const qs = req.query.toString();
  const isServer = typeof window === "undefined";
  let res: Response;
  try {
    res = await fetch(`${API_URL}${req.url}${qs ? `?${qs}` : ""}`, {
      method: req.method.toUpperCase(),
      headers: {
        ...(req.body !== undefined && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: req.body === undefined ? undefined : JSON.stringify(req.body),
      credentials: "include",
      signal: req.signal,
      ...(isServer && { next: { revalidate: 60 } }),
    });
  } catch (e) {
    if (req.signal?.aborted) throw e;
    throw new ApiError(0);
  }
  const text = await res.text();
  let data: unknown;
  try {
    data = text ? JSON.parse(text) : undefined;
  } catch {
    data = undefined;
  }
  return { status: res.status, data };
}

let refreshing: Promise<boolean> | null = null;

/** Đổi refresh token (cookie httpOnly) lấy access token mới. Nhiều nơi gọi cùng lúc chỉ gửi một request. */
export function refreshSession() {
  refreshing ??= send({ method: "post", url: "/auth/refresh", query: new URLSearchParams() })
    .then(({ status, data }) => {
      if (status === 200) {
        useSession.getState().signIn(data as Session);
        return true;
      }
      useSession.getState().clear();
      return false;
    })
    .catch(() => {
      // Mất mạng: coi như khách trong lần tải này nhưng giữ cookie để lần sau thử lại.
      useSession.setState({ status: "guest", accessToken: null, user: null });
      return false;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

async function call(
  method: Method,
  path: string,
  opts: { path?: Record<string, string>; query?: object; body?: unknown; signal?: AbortSignal } = {},
) {
  const url = path.replace(/\{(\w+)\}/g, (_, k: string) => encodeURIComponent(opts.path?.[k] ?? ""));
  const query = new URLSearchParams();
  for (const [k, v] of Object.entries(opts.query ?? {})) {
    if (v !== undefined && v !== null && v !== "") query.set(k, String(v));
  }
  const req: RawRequest = { method, url, query, body: opts.body, signal: opts.signal };
  let res = await send(req);
  if (res.status === 401 && !url.startsWith("/auth/") && useSession.getState().accessToken) {
    if (await refreshSession()) res = await send(req);
  }
  if (res.status >= 400) {
    throw new ApiError(res.status, (res.data as { code?: string } | undefined)?.code);
  }
  return res.data;
}

const bind =
  <M extends Method>(method: M) =>
  <P extends PathsWith<M>>(
    path: P,
    ...[opts]: Record<never, never> extends Options<P, paths[P][M]>
      ? [Options<P, paths[P][M]>?]
      : [Options<P, paths[P][M]>]
  ) =>
    call(method, path, opts as Parameters<typeof call>[2]) as Promise<Result<paths[P][M]>>;

export const api = {
  get: bind("get"),
  post: bind("post"),
  put: bind("put"),
  patch: bind("patch"),
  delete: bind("delete"),
};
