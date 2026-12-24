/**
 * API giả lập, chạy đúng hợp đồng trong contract/openapi.yaml.
 * Trình duyệt: dữ liệu nằm trong localStorage nên hai tab (khách và thợ) thấy nhau theo thời gian thực.
 * Server (SSR): dữ liệu mẫu trong bộ nhớ, chỉ đọc.
 */
import { distanceMeters } from "../geo";
import type {
  Conversation,
  ListingInput,
  NearbyRequest,
  Offer,
  OfferInput,
  Provider,
  ProviderInput,
  ProviderMe,
  RequestInput,
  ServiceRequest,
  User,
  Wallet,
} from "../types";
import { publish } from "./bus";
import {
  CATEGORIES,
  createSeed,
  type Db,
  type DbConversation,
  type DbOffer,
  type DbRequest,
  DEMO_PROVIDER,
  PRICES,
} from "./seed";

const DB_KEY = "cn-mock-db-v2";
const REFRESH_KEY = "cn-mock-refresh";
const UNLOCK_FEE = "10000";
const REQUEST_TTL = 30 * 60_000;
const isBrowser = typeof window !== "undefined";

let memory: Db | null = null;

function load(): Db {
  if (!isBrowser) return (memory ??= createSeed());
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw) as Db;
  } catch {
    // dữ liệu hỏng: tạo lại từ đầu
  }
  const db = createSeed();
  save(db);
  return db;
}

function save(db: Db) {
  if (!isBrowser) return;
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    throw new HttpError(507, "STORAGE_FULL");
  }
}

class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code?: string,
  ) {
    super(code);
  }
}
const fail = (status: number, code?: string): never => {
  throw new HttpError(status, code);
};
const uid = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
const nowIso = () => new Date().toISOString();
const found = <T>(x: T | undefined): T => x ?? fail(404);

/* ---------- Chuyển bản ghi thành dữ liệu trả về ---------- */
function publicProvider(p: ProviderMe, distanceM?: number): Provider {
  const { id, name, bio, categories, lat, lng, area, radiusKm, onDuty, rating, reviewCount, jobCount } = p;
  return { id, name, bio, categories, lat, lng, area, radiusKm, onDuty, rating, reviewCount, jobCount, distanceM };
}

function toOffer(db: Db, o: DbOffer): Offer {
  const { providerId, ...rest } = o;
  const p = found(db.providers.find((x) => x.id === providerId));
  const r = found(db.requests.find((x) => x.id === o.requestId));
  return { ...rest, provider: publicProvider(p, distanceMeters(p, r)) };
}

function toRequest(db: Db, r: DbRequest): ServiceRequest {
  const { customerId: _c, evergreen: _e, ...rest } = r;
  void _c;
  void _e;
  return { ...rest, offerCount: db.offers.filter((o) => o.requestId === r.id).length };
}

function toNearby(db: Db, r: DbRequest, me: ProviderMe): NearbyRequest {
  const unlocked = db.unlocks.some((u) => u.providerId === me.id && u.requestId === r.id);
  const mine = db.offers.find((o) => o.requestId === r.id && o.providerId === me.id);
  const customer = db.users.find((u) => u.id === r.customerId);
  return {
    id: r.id,
    category: r.category,
    description: r.description,
    images: r.images,
    area: me.area,
    distanceM: distanceMeters(me, r),
    status: r.status,
    createdAt: r.createdAt,
    expiresAt: r.expiresAt,
    unlockFee: UNLOCK_FEE,
    unlocked,
    contact:
      unlocked && customer
        ? { name: customer.name, phone: customer.phone, address: r.address, lat: r.lat, lng: r.lng }
        : undefined,
    myOffer: mine && toOffer(db, mine),
  };
}

function toConversation(db: Db, c: DbConversation, user: User): Conversation {
  const provider = found(db.providers.find((p) => p.id === c.providerId));
  const iAmCustomer = c.customerId === user.id;
  const peerId = iAmCustomer ? `u-${c.providerId}` : c.customerId;
  const messages = db.messages.filter((m) => m.conversationId === c.id);
  const last = messages.at(-1);
  const readAt = c.readAt[user.id] ?? "";
  return {
    id: c.id,
    peerName: iAmCustomer ? provider.name : (db.users.find((u) => u.id === c.customerId)?.name ?? "Khách"),
    peerProviderId: iAmCustomer ? c.providerId : undefined,
    lastMessage: last?.body,
    unread: messages.filter((m) => m.senderId !== user.id && m.createdAt > readAt).length,
    peerReadAt: c.readAt[peerId],
    updatedAt: last?.createdAt ?? c.createdAt,
  };
}

function wallet(db: Db, providerId: string): Wallet {
  const transactions = db.ledger
    .filter((t) => t.providerId === providerId)
    .map(({ providerId: _, ...t }) => (void _, t))
    .reverse();
  return { balance: transactions[0]?.balanceAfter ?? "0", transactions };
}

function post(db: Db, providerId: string, amount: bigint, kind: "topup" | "unlock", note: string) {
  const balance = BigInt(wallet(db, providerId).balance) + amount;
  if (balance < 0n) fail(402);
  db.ledger.push({
    id: uid("t"),
    providerId,
    amount: amount.toString(),
    balanceAfter: balance.toString(),
    kind,
    note,
    createdAt: nowIso(),
  });
}

function expire(db: Db) {
  const now = Date.now();
  for (const r of db.requests) {
    if (r.status !== "open" || Date.parse(r.expiresAt) > now) continue;
    if (r.evergreen) {
      r.createdAt = new Date(now - 3 * 60_000).toISOString();
      r.expiresAt = new Date(now + REQUEST_TTL).toISOString();
    } else r.status = "expired";
  }
}

const inReach = (p: ProviderMe, r: DbRequest) => {
  const d = distanceMeters(p, r);
  return p.categories.includes(r.category) && d <= p.radiusKm * 1000 && d <= r.radiusKm * 1000;
};

function openConversation(db: Db, customerId: string, providerId: string) {
  let c = db.conversations.find((x) => x.customerId === customerId && x.providerId === providerId);
  if (!c) {
    c = { id: uid("cv"), customerId, providerId, readAt: {}, createdAt: nowIso() };
    db.conversations.push(c);
  }
  return c;
}

function addMessage(db: Db, c: DbConversation, senderId: string, body: string) {
  const message = { id: uid("m"), conversationId: c.id, senderId, body, createdAt: nowIso() };
  db.messages.push(message);
  return () => publish({ event: "message.created", to: [c.customerId, `u-${c.providerId}`], payload: message });
}

function addOffer(db: Db, r: DbRequest, providerId: string, input: OfferInput) {
  const offer: DbOffer = {
    ...input,
    id: uid("of"),
    requestId: r.id,
    providerId,
    status: "pending",
    createdAt: nowIso(),
  };
  db.offers.push(offer);
  const payload = toOffer(db, offer);
  return { payload, emit: () => publish({ event: "offer.created", to: [r.customerId], payload }) };
}

/* ---------- Thợ mẫu tự phản hồi để demo được bằng một tab ---------- */
const isBot = (providerId: string) => /^p\d+$/.test(providerId) && providerId !== DEMO_PROVIDER;

function later(ms: number, run: (db: Db) => (() => void) | undefined) {
  if (!isBrowser) return;
  setTimeout(() => {
    const db = load();
    const emit = run(db);
    if (emit) {
      save(db);
      emit();
    }
  }, ms);
}

function botsBid(db: Db, r: DbRequest) {
  const notes = [
    "Tôi đang ở gần, có sẵn đồ nghề. Giá này gồm cả công.",
    "Xem tận nơi rồi mới làm, không phát sinh thêm.",
    "Có thể tới ngay. Phụ tùng nếu cần sẽ báo trước.",
  ];
  db.providers
    .filter((p) => isBot(p.id) && p.status === "approved" && p.onDuty && inReach(p, r))
    .sort((a, b) => distanceMeters(a, r) - distanceMeters(b, r))
    .slice(0, 3)
    .forEach((p, i) =>
      later(2500 + i * 3500, (fresh) => {
        const current = fresh.requests.find((x) => x.id === r.id);
        if (current?.status !== "open") return;
        const [from, to] = PRICES[r.category] ?? [100, 400];
        const price = Math.round((from + (to - from) * (0.3 + i * 0.12)) / 10) * 10;
        const etaMinutes = Math.max(5, Math.round(distanceMeters(p, r) / 350) + 4);
        return addOffer(fresh, current, p.id, { price: `${price}000`, etaMinutes, note: notes[i] }).emit;
      }),
    );
}

function botReply(c: DbConversation, body: string) {
  if (!isBot(c.providerId)) return;
  later(2200, (db) => {
    const current = db.conversations.find((x) => x.id === c.id);
    return current && addMessage(db, current, `u-${c.providerId}`, body);
  });
}

/* ---------- Định tuyến ---------- */
interface Ctx {
  db: Db;
  id: string;
  query: URLSearchParams;
  body: never;
  /** Người gọi; ném 401 nếu chưa đăng nhập. */
  user: () => User;
  /** Hồ sơ thợ của người gọi; ném 403 nếu không phải thợ. */
  provider: () => ProviderMe;
  admin: () => void;
  /** Việc chạy sau khi đã lưu dữ liệu, ví dụ phát sự kiện realtime. */
  after: (fn: () => void) => void;
}
type Handler = (c: Ctx) => unknown;

const session = (user: User) => ({ accessToken: `mock.${user.id}`, user });
const ownRequest = (c: Ctx) => {
  const r = found(c.db.requests.find((x) => x.id === c.id));
  if (r.customerId !== c.user().id) fail(404);
  return r;
};
const ownConversation = (c: Ctx) => {
  const user = c.user();
  const conv = found(c.db.conversations.find((x) => x.id === c.id));
  if (conv.customerId !== user.id && conv.providerId !== user.providerId) fail(404);
  return conv;
};
const ownListing = (c: Ctx) => {
  const listing = found(c.db.listings.find((l) => l.id === c.id));
  if (listing.providerId !== c.provider().id) fail(403);
  return listing;
};
const notifyRequest = (c: Ctx, r: DbRequest) => {
  const to = [r.customerId, ...c.db.offers.filter((o) => o.requestId === r.id).map((o) => `u-${o.providerId}`)];
  c.after(() => publish({ event: "request.updated", to, payload: { id: r.id, status: r.status } }));
};
const visible = (db: Db, providerId: string) =>
  db.providers.some((p) => p.id === providerId && p.status === "approved");

const routes: Record<string, Handler> = {
  "post /auth/otp/request": ({ body }) => {
    if (!/^0\d{9}$/.test((body as { phone: string }).phone)) fail(422, "PHONE_INVALID");
  },
  "post /auth/otp/verify": ({ db, body }) => {
    const { phone, code } = body as { phone: string; code: string };
    if (code !== "123456") fail(422, "OTP_INVALID");
    let user = db.users.find((u) => u.phone === phone);
    if (!user) {
      user = { id: uid("u"), phone, name: `Khách ${phone.slice(-4)}`, role: "customer" };
      db.users.push(user);
    }
    // sessionStorage thay cookie httpOnly để mỗi tab đăng nhập được một vai.
    sessionStorage.setItem(REFRESH_KEY, user.id);
    return session(user);
  },
  "post /auth/refresh": ({ db }) => {
    const id = isBrowser ? sessionStorage.getItem(REFRESH_KEY) : null;
    return session(db.users.find((u) => u.id === id) ?? fail(401));
  },
  "post /auth/logout": () => sessionStorage.removeItem(REFRESH_KEY),

  "get /categories": () => CATEGORIES,

  "get /providers": ({ db, query }) => {
    const center = { lat: Number(query.get("lat")), lng: Number(query.get("lng")) };
    const radius = Number(query.get("r") ?? 5) * 1000;
    const category = query.get("category");
    const minRating = Number(query.get("minRating") ?? 0);
    const limit = Math.min(200, Number(query.get("limit") ?? 10));
    const all = db.providers
      .filter((p) => p.status === "approved")
      .filter((p) => !category || p.categories.includes(category))
      .filter((p) => query.get("onDuty") !== "true" || p.onDuty)
      .filter((p) => p.rating >= minRating)
      .map((p) => publicProvider(p, distanceMeters(center, p)))
      .filter((p) => p.distanceM! <= radius)
      .sort((a, b) => a.distanceM! - b.distanceM! || a.id.localeCompare(b.id));
    const cursor = query.get("cursor");
    const start = cursor ? all.findIndex((p) => p.id === cursor) + 1 : 0;
    const items = all.slice(start, start + limit);
    return { items, total: all.length, nextCursor: start + limit < all.length ? items.at(-1)!.id : null };
  },
  "get /providers/:id": ({ db, id }) =>
    publicProvider(found(db.providers.find((p) => p.id === id && p.status === "approved"))),
  "get /providers/:id/reviews": ({ db, id }) =>
    db.reviews.filter((r) => r.providerId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  "post /providers": ({ db, user, body }) => {
    const u = user();
    if (u.role !== "customer") fail(409);
    const id = uid("pv");
    // Người dùng của thợ luôn có id `u-<providerId>`: chuyển toàn bộ dữ liệu cũ sang id mới.
    const oldId = u.id;
    u.id = `u-${id}`;
    for (const r of db.requests) if (r.customerId === oldId) r.customerId = u.id;
    for (const m of db.messages) if (m.senderId === oldId) m.senderId = u.id;
    for (const c of db.conversations) {
      if (c.customerId !== oldId) continue;
      c.customerId = u.id;
      if (c.readAt[oldId]) c.readAt[u.id] = c.readAt[oldId];
    }
    const input = body as ProviderInput;
    u.role = "provider";
    u.providerId = id;
    u.name = input.name;
    db.providers.push({
      ...input,
      id,
      phone: u.phone,
      onDuty: false,
      rating: 0,
      reviewCount: 0,
      jobCount: 0,
      status: "pending",
      createdAt: nowIso(),
    });
    post(db, id, 50_000n, "topup", "Tặng thợ mới");
    sessionStorage.setItem(REFRESH_KEY, u.id);
    return session(u);
  },

  "get /provider/me": ({ provider }) => provider(),
  "patch /provider/me": ({ db, provider, body }) => {
    const p = provider();
    Object.assign(p, body);
    if (p.status === "rejected") {
      p.status = "pending";
      p.rejectReason = undefined;
    }
    for (const l of db.listings) if (l.providerId === p.id) Object.assign(l, { providerName: p.name, area: p.area });
    return p;
  },
  "put /provider/me/duty": ({ provider, body }) => {
    const p = provider();
    const { onDuty, lat, lng } = body as { onDuty: boolean; lat?: number; lng?: number };
    if (p.status !== "approved") fail(403, "PROVIDER_NOT_APPROVED");
    p.onDuty = onDuty;
    if (lat !== undefined && lng !== undefined) Object.assign(p, { lat, lng });
    return p;
  },

  "get /listings": ({ db, query }) =>
    db.listings.filter(
      (l) =>
        (!query.get("providerId") || l.providerId === query.get("providerId")) &&
        (!query.get("category") || l.category === query.get("category")) &&
        (!!query.get("providerId") || visible(db, l.providerId)),
    ),
  "get /listings/:id": ({ db, id }) => found(db.listings.find((l) => l.id === id && visible(db, l.providerId))),
  "post /listings": ({ db, provider, body }) => {
    const p = provider();
    const listing = {
      ...(body as ListingInput),
      id: uid("l"),
      providerId: p.id,
      providerName: p.name,
      providerRating: p.rating,
      providerReviewCount: p.reviewCount,
      area: p.area,
    };
    db.listings.push(listing);
    return listing;
  },
  "patch /listings/:id": (c) => Object.assign(ownListing(c), c.body),
  "delete /listings/:id": (c) => {
    const listing = ownListing(c);
    c.db.listings = c.db.listings.filter((l) => l !== listing);
  },

  "get /requests": ({ db, user }) => {
    const me = user().id;
    return db.requests
      .filter((r) => r.customerId === me)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((r) => toRequest(db, r));
  },
  "post /requests": (c) => {
    const { db } = c;
    const r: DbRequest = {
      ...(c.body as RequestInput),
      id: uid("rq"),
      customerId: c.user().id,
      status: "open",
      createdAt: nowIso(),
      expiresAt: new Date(Date.now() + REQUEST_TTL).toISOString(),
      reviewed: false,
    };
    db.requests.push(r);
    const targets = db.providers.filter(
      (p) => p.status === "approved" && p.onDuty && `u-${p.id}` !== r.customerId && inReach(p, r),
    );
    c.after(() => {
      for (const p of targets) {
        if (!isBot(p.id)) publish({ event: "request.created", to: [`u-${p.id}`], payload: toNearby(db, r, p) });
      }
      botsBid(db, r);
    });
    return toRequest(db, r);
  },
  "get /requests/nearby": ({ db, provider }) => {
    const p = provider();
    return db.requests
      .filter((r) => {
        if (r.customerId === `u-${p.id}`) return false;
        const involved = db.unlocks.some((u) => u.providerId === p.id && u.requestId === r.id);
        return involved || (r.status === "open" && p.status === "approved" && inReach(p, r));
      })
      .map((r) => toNearby(db, r, p))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  "get /requests/:id": (c) => toRequest(c.db, ownRequest(c)),
  "post /requests/:id/cancel": (c) => {
    const r = ownRequest(c);
    if (r.status !== "open") fail(409, "REQUEST_CLOSED");
    r.status = "cancelled";
    notifyRequest(c, r);
    return toRequest(c.db, r);
  },
  "post /requests/:id/complete": (c) => {
    const r = ownRequest(c);
    if (r.status !== "matched") fail(409, "REQUEST_CLOSED");
    r.status = "completed";
    const offer = c.db.offers.find((o) => o.id === r.acceptedOfferId);
    const p = c.db.providers.find((x) => x.id === offer?.providerId);
    if (p) p.jobCount += 1;
    notifyRequest(c, r);
    return toRequest(c.db, r);
  },
  "get /requests/:id/offers": (c) => {
    const r = ownRequest(c);
    return c.db.offers.filter((o) => o.requestId === r.id).map((o) => toOffer(c.db, o));
  },
  "post /requests/:id/offers": (c) => {
    const { db, id } = c;
    const p = c.provider();
    const r = found(db.requests.find((x) => x.id === id));
    if (r.status !== "open") fail(409, "REQUEST_CLOSED");
    if (!db.unlocks.some((u) => u.providerId === p.id && u.requestId === id)) fail(403, "UNLOCK_REQUIRED");
    if (db.offers.some((o) => o.providerId === p.id && o.requestId === id)) fail(409, "OFFER_EXISTS");
    const { payload, emit } = addOffer(db, r, p.id, c.body as OfferInput);
    c.after(emit);
    return payload;
  },
  "post /requests/:id/unlock": ({ db, id, provider }) => {
    const p = provider();
    if (p.status !== "approved") fail(403, "PROVIDER_NOT_APPROVED");
    const r = found(db.requests.find((x) => x.id === id));
    if (!db.unlocks.some((u) => u.providerId === p.id && u.requestId === id)) {
      if (r.status !== "open") fail(409, "REQUEST_CLOSED");
      if (!inReach(p, r)) fail(403);
      const name = CATEGORIES.find((x) => x.slug === r.category)?.name ?? r.category;
      post(db, p.id, -BigInt(UNLOCK_FEE), "unlock", `Mở khoá liên hệ: ${name}`);
      db.unlocks.push({ providerId: p.id, requestId: id });
    }
    return toNearby(db, r, p);
  },
  "post /requests/:id/review": (c) => {
    const r = ownRequest(c);
    if (r.status !== "completed" || r.reviewed) fail(409);
    const offer = found(c.db.offers.find((o) => o.id === r.acceptedOfferId));
    const p = found(c.db.providers.find((x) => x.id === offer.providerId));
    const { rating, comment } = c.body as { rating: number; comment: string };
    const review = { id: uid("rv"), providerId: p.id, authorName: c.user().name, rating, comment, createdAt: nowIso() };
    c.db.reviews.push(review);
    p.rating = Math.round(((p.rating * p.reviewCount + rating) / (p.reviewCount + 1)) * 10) / 10;
    p.reviewCount += 1;
    for (const l of c.db.listings) {
      if (l.providerId === p.id) Object.assign(l, { providerRating: p.rating, providerReviewCount: p.reviewCount });
    }
    r.reviewed = true;
    return review;
  },
  "post /offers/:id/accept": (c) => {
    const offer = found(c.db.offers.find((o) => o.id === c.id));
    const r = found(c.db.requests.find((x) => x.id === offer.requestId));
    if (r.customerId !== c.user().id) fail(404);
    if (r.status !== "open") fail(409, "REQUEST_CLOSED");
    for (const o of c.db.offers) if (o.requestId === r.id) o.status = o === offer ? "accepted" : "declined";
    const conv = openConversation(c.db, r.customerId, offer.providerId);
    Object.assign(r, { status: "matched", acceptedOfferId: offer.id, conversationId: conv.id });
    notifyRequest(c, r);
    c.after(() =>
      botReply(conv, `Tôi nhận việc rồi, khoảng ${offer.etaMinutes} phút nữa tới. Bạn để ý điện thoại giúp nhé.`),
    );
    return toRequest(c.db, r);
  },

  "get /conversations": ({ db, user }) => {
    const u = user();
    return db.conversations
      .filter((c) => c.customerId === u.id || c.providerId === u.providerId)
      .map((c) => toConversation(db, c, u))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },
  "post /conversations": ({ db, user, body }) => {
    const u = user();
    const { providerId } = body as { providerId: string };
    if (!visible(db, providerId)) fail(404);
    if (u.providerId === providerId) fail(409);
    return toConversation(db, openConversation(db, u.id, providerId), u);
  },
  "get /conversations/:id/messages": (c) => {
    const conv = ownConversation(c);
    return c.db.messages.filter((m) => m.conversationId === conv.id);
  },
  "post /conversations/:id/messages": (c) => {
    const conv = ownConversation(c);
    const user = c.user();
    const text = (c.body as { body: string }).body.trim();
    if (!text) fail(422);
    const emit = addMessage(c.db, conv, user.id, text);
    conv.readAt[user.id] = nowIso();
    c.after(() => {
      emit();
      if (user.id === conv.customerId)
        botReply(conv, "Tôi đọc được tin rồi. Bạn gửi thêm địa chỉ và tình trạng cụ thể nhé.");
    });
    return c.db.messages.at(-1);
  },
  "post /conversations/:id/read": (c) => {
    const conv = ownConversation(c);
    const readerId = c.user().id;
    const readAt = (conv.readAt[readerId] = nowIso());
    const to = [conv.customerId, `u-${conv.providerId}`].filter((x) => x !== readerId);
    c.after(() => publish({ event: "conversation.read", to, payload: { conversationId: conv.id, readerId, readAt } }));
  },

  "get /wallet": ({ db, provider }) => wallet(db, provider().id),
  "post /wallet/topup": ({ db, provider, body }) => {
    const { amount } = body as { amount: string };
    if (!/^\d+$/.test(amount) || BigInt(amount) < 10_000n || BigInt(amount) > 10_000_000n) fail(422);
    post(db, provider().id, BigInt(amount), "topup", "Nạp tiền vào ví");
    return wallet(db, provider().id);
  },

  "post /reports": ({ db, user, body }) => {
    const input = body as { providerId: string; reason: string; detail: string };
    const p = found(db.providers.find((x) => x.id === input.providerId));
    const report = {
      ...input,
      id: uid("rp"),
      providerName: p.name,
      reporterName: user().name,
      status: "open" as const,
      createdAt: nowIso(),
    };
    db.reports.push(report);
    return report;
  },
  "get /admin/providers": ({ db, admin }) => {
    admin();
    return db.providers.filter((p) => p.status === "pending").sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  },
  "post /admin/providers/:id/decision": ({ db, id, admin, body }) => {
    admin();
    const p = found(db.providers.find((x) => x.id === id));
    if (p.status !== "pending") fail(409);
    const { approve, reason } = body as { approve: boolean; reason?: string };
    p.status = approve ? "approved" : "rejected";
    p.rejectReason = approve ? undefined : reason;
  },
  "get /admin/reports": ({ db, admin }) => {
    admin();
    return [...db.reports].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  "post /admin/reports/:id/resolve": ({ db, id, admin, body }) => {
    admin();
    const report = found(db.reports.find((x) => x.id === id));
    if (report.status !== "open") fail(409);
    const suspend = (body as { action: "dismiss" | "suspend" }).action === "suspend";
    report.status = suspend ? "suspended" : "dismissed";
    const p = db.providers.find((x) => x.id === report.providerId);
    if (suspend && p) Object.assign(p, { status: "suspended", onDuty: false });
  },
};

function match(method: string, url: string): [Handler, string] {
  const exact = routes[`${method} ${url}`];
  if (exact) return [exact, ""];
  const key = method + " " + url;
  for (const [pattern, handler] of Object.entries(routes)) {
    if (!pattern.includes(":id")) continue;
    const [head, tail] = pattern.split(":id");
    const id = key.slice(head.length, key.length - tail.length);
    if (key.startsWith(head) && key.endsWith(tail) && id && !id.includes("/")) return [handler, decodeURIComponent(id)];
  }
  return fail(404);
}

export async function mockFetch(req: {
  method: string;
  url: string;
  query: URLSearchParams;
  body?: unknown;
  token: string | null;
}): Promise<{ status: number; data: unknown }> {
  if (isBrowser) await new Promise((r) => setTimeout(r, 120));
  try {
    // Từ đây tới lúc save() là đồng bộ nên các request không giẫm lên nhau.
    const [handler, id] = match(req.method, req.url);
    const db = load();
    expire(db);
    const effects: (() => void)[] = [];
    const user = () => db.users.find((u) => `mock.${u.id}` === req.token) ?? fail(401);
    const result = handler({
      db,
      id,
      query: req.query,
      body: req.body as never,
      user,
      provider: () => db.providers.find((p) => p.id === user().providerId) ?? fail(403),
      admin: () => void (user().role === "admin" || fail(403)),
      after: (fn) => effects.push(fn),
    });
    const data = result === undefined ? undefined : JSON.parse(JSON.stringify(result));
    if (req.method !== "get") save(db);
    effects.forEach((fn) => fn());
    return { status: data === undefined ? 204 : 200, data };
  } catch (e) {
    if (e instanceof HttpError) return { status: e.status, data: { code: e.code } };
    throw e;
  }
}
