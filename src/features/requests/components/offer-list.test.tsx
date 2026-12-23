import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import type { Offer } from "@/lib/types";
import { OfferList } from "./request-detail";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/" }));

const offer = (id: string, name: string, price: string, etaMinutes: number): Offer => ({
  id,
  requestId: "r",
  price,
  etaMinutes,
  note: "",
  status: "pending",
  createdAt: new Date().toISOString(),
  provider: {
    id,
    name,
    bio: "",
    categories: ["va-xe"],
    lat: 0,
    lng: 0,
    area: "",
    radiusKm: 5,
    onDuty: true,
    rating: 5,
    reviewCount: 1,
    jobCount: 1,
  },
});

it("xếp theo giá dạng bigint, đổi được sang thời gian tới, chọn đúng báo giá", async () => {
  const onAccept = vi.fn();
  const offers = [offer("a", "An", "100000", 5), offer("b", "Bình", "90000", 20)];
  render(
    <QueryClientProvider client={new QueryClient()}>
      <OfferList offers={offers} canAccept onAccept={onAccept} />
    </QueryClientProvider>,
  );
  const names = () => screen.getAllByRole("button", { name: /^Chọn/ }).map((b) => b.getAttribute("aria-label"));
  expect(names()).toEqual(["Chọn Bình", "Chọn An"]);
  await userEvent.click(screen.getByRole("button", { name: "Tới sớm nhất trước" }));
  expect(names()).toEqual(["Chọn An", "Chọn Bình"]);
  await userEvent.click(screen.getByRole("button", { name: "Chọn An" }));
  expect(onAccept).toHaveBeenCalledWith(offers[0]);
});
