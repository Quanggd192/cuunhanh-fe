# CứuNhanh Web: kế hoạch Frontend

> Repo đề xuất: `cuunhanh-web` (tách riêng với `cuunhanh-api`).
> Mục tiêu: có giao diện thật để demo CứuNhanh khi phỏng vấn Senior Fullstack, đi song song với lộ trình BE 8 tuần, không lấn thời gian học BE.

## 1. Mục tiêu

- Người dùng tìm được thợ gần mình theo danh mục, xem trên bản đồ, chat trực tiếp.
- Người dùng đăng **yêu cầu khẩn**, thấy báo giá của thợ đổ về theo thời gian thực, chọn 1 thợ.
- Thợ bật/tắt trực, nhận yêu cầu gần mình, gửi báo giá, quản lý tin dịch vụ và ví.
- Admin duyệt hồ sơ thợ, xử lý báo cáo vi phạm.
- Điểm cộng khi phỏng vấn: type an toàn từ BE tới FE, realtime, bản đồ, test E2E, deploy thật.

## 2. Stack

| Phần | Chọn | Lý do |
|---|---|---|
| Framework | Next.js (App Router), TypeScript | Đúng stack anh nhắm (React/Next.js), SSR cho trang công khai (SEO tin dịch vụ) |
| UI | Tailwind CSS + shadcn/ui | Nhanh, đẹp, tự sở hữu component |
| Gọi API | TanStack Query + `fetch` wrapper | Cache, retry, refetch, optimistic update |
| Type API | `openapi-typescript` sinh type từ Swagger của NestJS | FE và BE dùng chung hợp đồng, đổi BE là FE báo lỗi type |
| Form | react-hook-form + Zod | Validate giống BE |
| Bản đồ | MapLibre GL JS (+ react-map-gl) với tile OpenStreetMap/MapTiler | Miễn phí, không cần thẻ Google |
| Realtime | socket.io-client | Khớp Socket.IO bên BE (chat, báo giá mới) |
| State client | Zustand (chỉ cho state UI nhỏ: phiên đăng nhập, vị trí hiện tại) | Server state đã để TanStack Query lo |
| Ảnh | Upload thẳng lên MinIO bằng presigned URL do BE cấp | Không đi qua server Next.js |
| Test | Vitest + Testing Library (unit), Playwright (E2E) | |
| Chất lượng | ESLint, Prettier, Husky + lint-staged | |
| Deploy | Vercel (FE), BE deploy riêng theo tuần 8 | |

## 3. Trang và luồng

### Công khai
| Route | Nội dung |
|---|---|
| `/` | Ô tìm kiếm (danh mục + vị trí), danh mục nổi bật, nút "Cần gấp" |
| `/tim-kiem?category=&lat=&lng=&r=` | Danh sách thợ + bản đồ, lọc theo bán kính, đang trực, đánh giá; sắp xếp theo khoảng cách |
| `/tho/[id]` | Hồ sơ thợ: giới thiệu, đánh giá, khu vực phục vụ, tin dịch vụ, nút Chat |
| `/dich-vu/[id]` | Chi tiết tin dịch vụ: ảnh, giá từ/đến, phí đến tận nơi |
| `/danh-muc/[slug]` | Trang danh mục (SSR, tốt cho SEO) |

### Đăng nhập
| Route | Nội dung |
|---|---|
| `/dang-nhap` | Nhập SĐT, nhận OTP, nhập mã (khớp tuần 3 BE) |

### Khách hàng
| Route | Nội dung |
|---|---|
| `/yeu-cau/moi` | Form yêu cầu khẩn: danh mục, mô tả, ảnh, ghim vị trí trên bản đồ, bán kính |
| `/yeu-cau/[id]` | Trạng thái yêu cầu, **báo giá đổ về realtime**, chọn thợ, đếm ngược hết hạn |
| `/yeu-cau` | Lịch sử yêu cầu |
| `/tin-nhan`, `/tin-nhan/[id]` | Danh sách hội thoại, khung chat realtime, đã đọc |
| `/danh-gia/[requestId]` | Đánh giá thợ sau khi xong việc |

### Thợ
| Route | Nội dung |
|---|---|
| `/tho/bang-dieu-khien` | Nút bật/tắt trực (gửi vị trí hiện tại), yêu cầu gần đây, thống kê nhanh |
| `/tho/yeu-cau-gan-day` | Danh sách yêu cầu khẩn quanh mình, mở khoá liên hệ (trừ credit), gửi báo giá |
| `/tho/tin-dich-vu` | CRUD tin dịch vụ + upload ảnh |
| `/tho/vi` | Số dư, nạp tiền (giả lập), lịch sử giao dịch (ledger) |
| `/tho/ho-so` | Hồ sơ, giấy tờ xác minh, khu vực phục vụ (vẽ vòng tròn trên bản đồ) |

### Admin
| Route | Nội dung |
|---|---|
| `/admin/tho-cho-duyet` | Duyệt / từ chối hồ sơ thợ |
| `/admin/bao-cao` | Xử lý báo cáo vi phạm |

## 4. Cấu trúc thư mục

```
cuunhanh-web/
├─ src/
│  ├─ app/                    # Route theo App Router
│  │  ├─ (public)/            # Trang công khai
│  │  ├─ (auth)/dang-nhap/
│  │  ├─ (customer)/          # Cần đăng nhập vai customer
│  │  ├─ tho/                 # Khu vực thợ
│  │  └─ admin/
│  ├─ components/
│  │  ├─ ui/                  # shadcn/ui
│  │  ├─ map/                 # MapView, ProviderMarker, RadiusCircle, LocationPicker
│  │  └─ chat/
│  ├─ features/               # Theo nghiệp vụ: search, requests, offers, chat, wallet...
│  │  └─ requests/
│  │     ├─ api.ts            # Hàm gọi API
│  │     ├─ queries.ts        # useRequest, useCreateRequest (TanStack Query)
│  │     └─ components/
│  ├─ lib/
│  │  ├─ api-client.ts        # fetch wrapper: base URL, token, refresh, lỗi
│  │  ├─ api-types.ts         # Sinh từ OpenAPI, KHÔNG sửa tay
│  │  ├─ socket.ts            # Kết nối socket.io-client
│  │  └─ format.ts            # Định dạng tiền VND (bigint), khoảng cách, thời gian
│  └─ middleware.ts           # Chặn route theo vai trò
├─ e2e/                       # Playwright
└─ .env.example               # NEXT_PUBLIC_API_URL, NEXT_PUBLIC_SOCKET_URL, NEXT_PUBLIC_MAP_STYLE_URL
```

## 5. Lưu ý kỹ thuật

- **Tiền**: BE trả tiền dạng chuỗi (bigint), FE giữ dạng chuỗi/`BigInt`, chỉ format khi hiển thị (`Intl.NumberFormat('vi-VN')`). Không đổi sang `number` để tính.
- **Toạ độ**: API dùng `lat`, `lng` rõ tên. Nhớ MapLibre nhận `[lng, lat]`, giống `ST_MakePoint(lng, lat)` bên PostGIS.
- **Vị trí người dùng**: `navigator.geolocation`, có phương án nhập địa chỉ tay khi bị từ chối quyền.
- **Auth**: access token ngắn hạn trong bộ nhớ, refresh token trong cookie httpOnly do BE đặt. `middleware.ts` chỉ kiểm tra có phiên, quyền thật vẫn do BE kiểm tra.
- **Realtime**: khi có sự kiện `offer.created` hoặc `message.created` thì cập nhật cache TanStack Query (`setQueryData`), không gọi lại toàn bộ API.
- **Lỗi từ BE**: map mã lỗi (409 trùng, 422 validate, 402 hết credit) sang thông báo tiếng Việt dễ hiểu.
- **Hiệu năng**: danh sách thợ dùng phân trang con trỏ (cursor) theo BE tuần 5; bản đồ gom cụm marker khi nhiều điểm.

## 6. Lộ trình (song song lộ trình BE)

Thời lượng gợi ý: 30–45 phút/ngày hoặc dồn vào cuối tuần, sau khi xong phần BE của ngày.

| Tuần BE | Ngày (thực tế, đã dời 3 ngày) | FE làm gì |
|---|---|---|
| 1–2 | đến 30/12/2026 | Khởi tạo repo, Tailwind + shadcn/ui, layout, `api-client`, sinh type từ Swagger; trang chủ và danh mục dùng API categories/listings |
| 3 | 31/12 – 06/01/2027 | Đăng nhập OTP, lưu phiên, `middleware.ts` theo vai trò |
| 4 | 07/01 – 13/01 | Form yêu cầu khẩn + chọn vị trí trên bản đồ; trang thợ nhận yêu cầu, gửi báo giá; ví và lịch sử giao dịch |
| 5 | 14/01 – 20/01 | Trang tìm kiếm danh sách + bản đồ, lọc bán kính, gom cụm marker, phân trang con trỏ |
| 6 | 21/01 – 27/01 | Chat realtime, báo giá đổ về realtime, thông báo |
| 7 | 28/01 – 03/02 | Vitest cho component chính, Playwright cho 3 luồng: tìm thợ, đăng yêu cầu và chọn báo giá, chat |
| 8 | 04/02 – 08/02 | Deploy Vercel, trang admin tối giản, quay video demo 2 phút, viết README có ảnh chụp màn hình |

## 7. Checklist hoàn thành

- [ ] Type API sinh tự động, CI báo lỗi khi BE đổi hợp đồng
- [ ] Luồng khẩn cấp chạy end-to-end: đăng yêu cầu → thợ gần nhận → báo giá realtime → chọn → chat → đánh giá
- [ ] Bản đồ hiển thị đúng thợ trong bán kính, khớp kết quả `ST_DWithin` bên BE
- [ ] Giao diện mobile dùng tốt (người cần cứu hộ chủ yếu dùng điện thoại)
- [ ] Lighthouse trang công khai ≥ 90 (Performance, Accessibility, SEO)
- [ ] 3 test Playwright chạy trong GitHub Actions
- [ ] Deploy thật, có link demo trong CV và README
