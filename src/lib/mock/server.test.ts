import { beforeEach, describe, expect, it } from "vitest";
import { api, ApiError } from "../api-client";
import { distanceMeters } from "../geo";
import { useSession } from "../session";

const login = async (phone: string) =>
  useSession.getState().signIn(await api.post("/auth/otp/verify", { body: { phone, code: "123456" } }));
const CENTER = { lat: 10.7725, lng: 106.698 };
const REQUEST = {
  category: "va-xe",
  description: "Xe xẹp bánh sau giữa đường",
  images: [],
  ...CENTER,
  address: "Bến Thành",
  radiusKm: 5,
};

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  useSession.getState().clear();
});

it("tìm thợ: đúng bán kính, xếp theo khoảng cách, phân trang không trùng không sót", async () => {
  const query = { ...CENTER, r: 8, limit: 4 };
  const all = await api.get("/providers", { query: { ...query, limit: 200 } });
  const ids: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await api.get("/providers", { query: { ...query, cursor } });
    ids.push(...page.items.map((p) => p.id));
    cursor = page.nextCursor ?? undefined;
  } while (cursor);
  expect(ids).toEqual(all.items.map((p) => p.id));
  expect(new Set(ids).size).toBe(all.total);
  expect(all.items.every((p) => distanceMeters(CENTER, p) <= 8000)).toBe(true);
  const d = all.items.map((p) => p.distanceM!);
  expect(d).toEqual([...d].sort((a, b) => a - b));
});

describe("luồng khẩn cấp", () => {
  it("đăng yêu cầu, mở khoá, báo giá, chọn, xong việc, đánh giá", async () => {
    await login("0900000001");
    const r = await api.post("/requests", { body: REQUEST });
    const path = { id: r.id };

    await login("0900000002");
    const offer = { price: "80000", etaMinutes: 10, note: "" };
    await expect(api.post("/requests/{id}/offers", { path, body: offer })).rejects.toMatchObject({ status: 403 });
    const before = (await api.get("/requests/nearby")).find((x) => x.id === r.id)!;
    expect(before.contact).toBeUndefined();
    expect((await api.post("/requests/{id}/unlock", { path })).contact?.phone).toBe("0900000001");
    await api.post("/requests/{id}/unlock", { path }); // mở lại không trừ tiền lần hai
    expect((await api.get("/wallet")).balance).toBe("80000");
    const sent = await api.post("/requests/{id}/offers", { path, body: offer });
    await expect(api.post("/requests/{id}/offers", { path, body: offer })).rejects.toMatchObject({
      status: 409,
      code: "OFFER_EXISTS",
    });

    await login("0900000001");
    const matched = await api.post("/offers/{id}/accept", { path: { id: sent.id } });
    expect(matched.status).toBe("matched");
    expect(matched.conversationId).toBeTruthy();
    await api.post("/requests/{id}/complete", { path });
    await api.post("/requests/{id}/review", { path, body: { rating: 5, comment: "Tốt" } });
    expect((await api.get("/providers/{id}/reviews", { path: { id: "p1" } }))[0].comment).toBe("Tốt");
  });

  it("hết tiền thì báo 402 bằng tiếng Việt", async () => {
    await login("0900000002");
    const db = JSON.parse(localStorage.getItem("cn-mock-db-v2")!);
    db.ledger = [];
    localStorage.setItem("cn-mock-db-v2", JSON.stringify(db));
    const error = await api.post("/requests/{id}/unlock", { path: { id: "rq-a" } }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).message).toMatch(/Nạp thêm/);
  });
});

it("chặn người không phải chủ và không phải admin", async () => {
  await expect(api.get("/requests")).rejects.toMatchObject({ status: 401 });
  await login("0900000002");
  await expect(api.get("/requests/{id}", { path: { id: "rq-old" } })).rejects.toMatchObject({ status: 404 });
  await expect(api.get("/admin/reports")).rejects.toMatchObject({ status: 403 });
});

it("đăng ký thợ: chờ duyệt, chưa bật trực được, duyệt xong thì hiện khi tìm", async () => {
  await login("0911111111");
  const session = await api.post("/providers", {
    body: {
      name: "Thợ Mới",
      bio: "Thợ mới vào nghề",
      categories: ["va-xe"],
      ...CENTER,
      area: "Bến Thành",
      radiusKm: 5,
      documents: [],
    },
  });
  useSession.getState().signIn(session);
  const id = session.user.providerId!;
  await expect(api.put("/provider/me/duty", { body: { onDuty: true } })).rejects.toMatchObject({ status: 403 });
  await expect(api.get("/providers/{id}", { path: { id } })).rejects.toMatchObject({ status: 404 });
  await login("0900000003");
  await api.post("/admin/providers/{id}/decision", { path: { id }, body: { approve: true } });
  expect((await api.get("/providers/{id}", { path: { id } })).name).toBe("Thợ Mới");
});
