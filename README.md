# CứuNhanh Web

Tìm thợ gần bạn trên bản đồ; việc gấp thì đăng một lần, thợ quanh đó gửi báo giá theo thời gian thực.
Next.js (App Router), TypeScript, Tailwind CSS, TanStack Query, MapLibre, Socket.IO.

## Chạy

```bash
npm install
npm run dev   # http://localhost:3000
```

Chưa cần backend. Khi `NEXT_PUBLIC_API_URL` trống, web dùng API giả lập (`src/lib/mock`) lưu trong `localStorage`.
Mã OTP luôn là `123456`:

| Số điện thoại | Vai        |
| ------------- | ---------- |
| 0900000001    | Khách hàng |
| 0900000002    | Thợ        |
| 0900000003    | Quản trị   |

**Demo realtime:** mở hai tab, một tab vào vai khách, một tab vào vai thợ. Khách đăng yêu cầu "Vá xe" quanh Bến Thành,
yêu cầu hiện ngay bên thợ và báo giá đổ về bên khách. Chỉ mở một tab thì các thợ mẫu tự báo giá sau vài giây.
Xoá dữ liệu trang trong trình duyệt để quay về dữ liệu ban đầu.

## Nối với cuunhanh-api

1. Chép `.env.example` thành `.env.local`, điền `NEXT_PUBLIC_API_URL`.
2. Sinh lại type từ Swagger: `OPENAPI_URL=http://localhost:4000/docs-json npm run gen:api`.
3. Chạy `npm run typecheck`: chỗ nào lệch hợp đồng sẽ báo lỗi.

`contract/openapi.yaml` là hợp đồng **tạm** do FE soạn khi BE chưa có Swagger. BE cần thêm:

- CORS cho phép credentials từ địa chỉ web; refresh token nằm trong cookie httpOnly.
- Lỗi trả về dạng `{ "code": "OFFER_EXISTS" }`. Danh sách mã đang dùng ở `src/lib/api-client.ts`.
- Socket.IO nhận `auth.token` và phát các sự kiện khai báo trong `RealtimeEvents` (`src/lib/types.ts`).

## Lệnh

| Lệnh                                | Việc                                                                        |
| ----------------------------------- | --------------------------------------------------------------------------- |
| `npm run lint`, `npm run typecheck` | Kiểm tra tĩnh                                                               |
| `npm test`                          | Unit test (Vitest)                                                          |
| `npm run build && npm run test:e2e` | E2E (Playwright), cần `npx playwright install --with-deps chromium` lần đầu |
| `npm run gen:api`                   | Sinh `src/lib/api-types.ts`                                                 |
