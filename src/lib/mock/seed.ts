import { AREAS } from "../geo";
import type {
  Category,
  Listing,
  Message,
  OfferInput,
  ProviderMe,
  Report,
  RequestInput,
  RequestStatus,
  Review,
  User,
  WalletTransaction,
} from "../types";

export interface DbRequest extends RequestInput {
  id: string;
  customerId: string;
  status: RequestStatus;
  createdAt: string;
  expiresAt: string;
  acceptedOfferId?: string;
  conversationId?: string;
  reviewed: boolean;
  /** Yêu cầu mẫu, tự gia hạn để lúc nào cũng có việc cho thợ demo. */
  evergreen?: boolean;
}
export interface DbOffer extends OfferInput {
  id: string;
  requestId: string;
  providerId: string;
  status: "pending" | "accepted" | "declined";
  createdAt: string;
}
export interface DbConversation {
  id: string;
  customerId: string;
  providerId: string;
  readAt: Record<string, string>;
  createdAt: string;
}
export interface Db {
  users: User[];
  providers: ProviderMe[];
  listings: Listing[];
  reviews: (Review & { providerId: string })[];
  requests: DbRequest[];
  offers: DbOffer[];
  unlocks: { providerId: string; requestId: string }[];
  conversations: DbConversation[];
  messages: Message[];
  ledger: (WalletTransaction & { providerId: string })[];
  reports: Report[];
}

export const CATEGORIES: Category[] = [
  {
    slug: "va-xe",
    name: "Vá xe",
    description: "Vá lốp, thay ruột, kích bình, chở xe máy về tiệm khi hỏng giữa đường.",
  },
  {
    slug: "sua-khoa",
    name: "Sửa khoá",
    description: "Mở khoá cửa nhà, khoá xe, két sắt, làm lại chìa và thay ổ khoá.",
  },
  {
    slug: "thong-cong",
    name: "Thông cống",
    description: "Thông cống, bồn cầu, chậu rửa bị nghẹt, hút hầm và khử mùi.",
  },
  {
    slug: "sua-dien",
    name: "Sửa điện",
    description: "Xử lý chập điện, mất điện một phần, thay aptomat, ổ cắm và dây dẫn.",
  },
  {
    slug: "sua-nuoc",
    name: "Sửa nước",
    description: "Sửa ống vỡ, rò rỉ, máy bơm không lên nước, thay vòi và phao bồn.",
  },
  { slug: "may-lanh", name: "Máy lạnh", description: "Máy lạnh không mát, chảy nước, kêu to; vệ sinh và nạp gas." },
  { slug: "cuu-ho-o-to", name: "Cứu hộ ô tô", description: "Kích bình, thay lốp dự phòng, kéo xe về gara." },
  { slug: "cua-cuon", name: "Cửa cuốn", description: "Cửa cuốn kẹt, đứt lò xo, hỏng mô tơ hoặc mất điều khiển." },
];

export const PRICES: Record<string, [number, number, number]> = {
  "va-xe": [40, 150, 20],
  "sua-khoa": [100, 350, 30],
  "thong-cong": [200, 600, 0],
  "sua-dien": [120, 450, 30],
  "sua-nuoc": [130, 500, 30],
  "may-lanh": [180, 650, 40],
  "cuu-ho-o-to": [300, 1200, 100],
  "cua-cuon": [250, 900, 50],
};

const NAMES = [
  "Nguyễn Văn Tâm",
  "Trần Quốc Bảo",
  "Lê Thị Hồng",
  "Phạm Minh Đức",
  "Huỳnh Tấn Lộc",
  "Võ Thành Danh",
  "Đặng Hữu Phước",
  "Bùi Thị Lan",
  "Đỗ Mạnh Hùng",
  "Hồ Gia Huy",
  "Ngô Đình Khôi",
  "Dương Thanh Sơn",
  "Lý Kim Ngân",
  "Phan Văn Tài",
  "Trương Công Vinh",
  "Mai Xuân Trường",
  "Cao Thị Bích",
  "Tạ Quang Huy",
  "Lâm Chí Hải",
  "Đinh Trọng Nghĩa",
  "Châu Ngọc Thạch",
  "Vũ Hoàng Long",
  "Kiều Anh Tuấn",
  "Tô Thị Mai",
];
const BIOS = [
  "Làm nghề hơn 10 năm. Báo giá trước, đồng ý mới làm.",
  "Có mặt nhanh trong khu vực, mang đủ đồ nghề và phụ tùng thường dùng.",
  "Nhận cả ban đêm và ngày lễ. Bảo hành công thợ 30 ngày.",
  "Thợ gia đình hai đời. Hỏng nhẹ sửa luôn, không vẽ thêm việc.",
];
const COMMENTS: [number, string][] = [
  [5, "Gọi lúc 11 giờ đêm vẫn tới. Làm gọn và đúng giá đã báo."],
  [5, "Tới sau 15 phút, nói rõ hỏng chỗ nào rồi mới sửa."],
  [4, "Sửa tốt, chỉ tới trễ hơn hẹn khoảng 10 phút."],
  [5, "Nhiệt tình, dọn sạch chỗ làm trước khi về."],
  [4, "Giá hợp lý. Sẽ gọi lại khi cần."],
  [3, "Sửa được nhưng phải quay lại lần hai mới hết hẳn."],
];
const TITLES: Record<string, string[]> = {
  "va-xe": ["Vá xe máy tận nơi, có cả ban đêm", "Kích bình và thay lốp xe máy"],
  "sua-khoa": ["Mở khoá cửa nhà không phá ổ", "Làm chìa xe máy, chìa cửa tại chỗ"],
  "thong-cong": ["Thông bồn cầu, chậu rửa bằng máy lò xo", "Thông cống nghẹt, không đục phá"],
  "sua-dien": ["Sửa chập điện, mất điện trong nhà", "Thay aptomat, ổ cắm, dây điện cũ"],
  "sua-nuoc": ["Sửa ống nước vỡ và rò rỉ", "Sửa máy bơm, thay vòi, thay phao"],
  "may-lanh": ["Vệ sinh máy lạnh, kiểm tra gas", "Sửa máy lạnh không mát, chảy nước"],
  "cuu-ho-o-to": ["Kích bình ô tô tận nơi", "Kéo xe về gara trong thành phố"],
  "cua-cuon": ["Sửa cửa cuốn bị kẹt", "Thay lò xo, mô tơ cửa cuốn"],
};

/** Số ngẫu nhiên có hạt giống: server và trình duyệt sinh ra cùng một dữ liệu. */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Hồ sơ của tài khoản thợ demo, do người dùng điều khiển nên không tự trả lời. */
export const DEMO_PROVIDER = "p1";

const HOUR = 3_600_000;

export function createSeed(now = Date.now()): Db {
  const rand = rng(2027);
  const ago = (ms: number) => new Date(now - ms).toISOString();
  const db: Db = {
    users: [
      { id: "u-customer", phone: "0900000001", name: "Ngọc Anh", role: "customer" },
      { id: "u-admin", phone: "0900000003", name: "Quản trị viên", role: "admin" },
    ],
    providers: [],
    listings: [],
    reviews: [],
    requests: [],
    offers: [],
    unlocks: [],
    conversations: [],
    messages: [],
    ledger: [],
    reports: [],
  };

  const COUNT = 96;
  for (let i = 0; i < COUNT; i++) {
    const id = `p${i + 1}`;
    const first = i === 0;
    const pending = i >= COUNT - 3;
    const area = first ? AREAS[0] : AREAS[i % AREAS.length];
    const main = CATEGORIES[(i * 5 + Math.floor(i / 13)) % CATEGORIES.length].slug;
    const extra = CATEGORIES[(i * 3 + 2) % CATEGORIES.length].slug;
    const categories = first ? ["va-xe", "sua-khoa"] : i % 3 === 0 && extra !== main ? [main, extra] : [main];
    const name = NAMES[i % NAMES.length].replace(/^(\S+)/, (m) =>
      i < NAMES.length ? m : NAMES[(i * 7 + 3) % NAMES.length].split(" ")[0],
    );
    const reviewCount = pending ? 0 : 3 + Math.floor(rand() * 4);
    const comments = Array.from({ length: reviewCount }, () => COMMENTS[Math.floor(rand() * COMMENTS.length)]);
    const rating = reviewCount ? Math.round((comments.reduce((s, c) => s + c[0], 0) / reviewCount) * 10) / 10 : 0;
    const phone = first ? "0900000002" : `09000001${String(i).padStart(2, "0")}`;

    db.users.push({ id: `u-${id}`, phone, name, role: "provider", providerId: id });
    db.providers.push({
      id,
      name,
      phone,
      categories,
      bio: BIOS[i % BIOS.length],
      lat: area.lat + (rand() - 0.5) * 0.034,
      lng: area.lng + (rand() - 0.5) * 0.034,
      area: `${area.name}, ${area.city}`,
      radiusKm: first ? 8 : 3 + Math.floor(rand() * 8),
      onDuty: !pending && (first || rand() < 0.65),
      rating,
      reviewCount,
      jobCount: pending ? 0 : reviewCount * 4 + Math.floor(rand() * 60),
      status: pending ? "pending" : "approved",
      documents: [],
      createdAt: ago((pending ? 5 + i - COUNT + 3 : 400 + i * 20) * HOUR),
    });
    comments.forEach(([stars, comment], k) =>
      db.reviews.push({
        id: `rv-${id}-${k}`,
        providerId: id,
        rating: stars,
        comment,
        authorName: NAMES[(i * 11 + k * 5 + 7) % NAMES.length].split(" ").slice(-2).join(" "),
        createdAt: ago((30 + k * 90 + rand() * 40) * HOUR),
      }),
    );
    if (pending) continue;
    categories.forEach((c, k) => {
      const [from, to, fee] = PRICES[c];
      db.listings.push({
        id: `l-${id}-${k}`,
        providerId: id,
        providerName: name,
        providerRating: rating,
        providerReviewCount: reviewCount,
        area: `${area.name}, ${area.city}`,
        category: c,
        title: TITLES[c][i % 2],
        description: `${CATEGORIES.find((x) => x.slug === c)!.description} Tôi xem tình trạng thực tế rồi báo giá chính xác trước khi làm. Phụ tùng thay thế tính riêng và có báo trước.`,
        priceFrom: `${from + (i % 4) * 10}000`,
        priceTo: `${to + (i % 5) * 20}000`,
        travelFee: `${fee}000`,
        images: [],
      });
    });
  }

  const me = db.providers[0];
  const request = (
    id: string,
    category: string,
    description: string,
    address: string,
    dLat: number,
    dLng: number,
    minutesAgo: number,
  ) =>
    db.requests.push({
      id,
      category,
      description,
      address,
      images: [],
      customerId: "u-guest",
      lat: me.lat + dLat,
      lng: me.lng + dLng,
      radiusKm: 5,
      status: "open",
      createdAt: ago(minutesAgo * 60_000),
      expiresAt: new Date(now + (30 - minutesAgo) * 60_000).toISOString(),
      reviewed: false,
      evergreen: true,
    });
  db.users.push({ id: "u-guest", phone: "0900000200", name: "Hoàng Nam", role: "customer" });
  request(
    "rq-a",
    "va-xe",
    "Xe tay ga bị cán đinh, bánh sau xẹp hẳn. Đang đứng trước cửa hàng tiện lợi.",
    "Gần chợ Bến Thành",
    0.006,
    0.004,
    4,
  );
  request(
    "rq-b",
    "sua-khoa",
    "Khoá cửa căn hộ, chìa để quên bên trong. Cửa gỗ, ổ khoá tay gạt.",
    "Chung cư đường Nguyễn Trãi",
    -0.009,
    -0.007,
    9,
  );

  // Một việc đã xong để tài khoản khách có lịch sử và hội thoại ngay từ đầu.
  db.requests.push({
    id: "rq-old",
    customerId: "u-customer",
    category: "sua-khoa",
    description: "Gãy chìa trong ổ khoá cổng.",
    images: [],
    lat: me.lat,
    lng: me.lng,
    address: "Bến Thành, TP. Hồ Chí Minh",
    radiusKm: 5,
    status: "completed",
    createdAt: ago(50 * HOUR),
    expiresAt: ago(49.5 * HOUR),
    acceptedOfferId: "of-old",
    conversationId: "cv-old",
    reviewed: false,
  });
  db.offers.push({
    id: "of-old",
    requestId: "rq-old",
    providerId: "p1",
    price: "220000",
    etaMinutes: 15,
    note: "Lấy chìa gãy và làm lại chìa mới tại chỗ.",
    status: "accepted",
    createdAt: ago(49.9 * HOUR),
  });
  db.unlocks.push({ providerId: "p1", requestId: "rq-old" });
  db.conversations.push({
    id: "cv-old",
    customerId: "u-customer",
    providerId: "p1",
    createdAt: ago(49.8 * HOUR),
    readAt: { "u-customer": ago(49 * HOUR), "u-p1": ago(47 * HOUR) },
  });
  const say = (id: string, senderId: string, body: string, hours: number) =>
    db.messages.push({ id, conversationId: "cv-old", senderId, body, createdAt: ago(hours * HOUR) });
  say("m1", "u-customer", "Anh ơi nhà em ở hẻm bên trái, cổng xanh nhé.", 49.7);
  say("m2", "u-p1", "Tôi thấy rồi, tới liền.", 49.6);
  say("m3", "u-p1", "Chìa mới dùng ổn không em? Bị rít thì nhắn tôi ghé tra dầu.", 48);

  db.ledger.push(
    {
      id: "t1",
      providerId: "p1",
      amount: "100000",
      balanceAfter: "100000",
      kind: "topup",
      note: "Nạp tiền vào ví",
      createdAt: ago(72 * HOUR),
    },
    {
      id: "t2",
      providerId: "p1",
      amount: "-10000",
      balanceAfter: "90000",
      kind: "unlock",
      note: "Mở khoá liên hệ: Sửa khoá",
      createdAt: ago(49.9 * HOUR),
    },
  );

  const report = (id: string, p: ProviderMe, reason: string, detail: string, hours: number) =>
    db.reports.push({
      id,
      providerId: p.id,
      providerName: p.name,
      reporterName: "Hoàng Nam",
      reason,
      detail,
      status: "open",
      createdAt: ago(hours * HOUR),
    });
  report(
    "rp1",
    db.providers[14],
    "Thu cao hơn giá đã báo",
    "Báo 150.000 nhưng xong việc đòi 400.000, không giải thích được phần chênh.",
    6,
  );
  report("rp2", db.providers[27], "Không tới như đã hẹn", "Nhận việc rồi tắt máy, tôi chờ hơn một tiếng.", 27);
  return db;
}
