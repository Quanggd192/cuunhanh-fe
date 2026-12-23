import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AREAS, type LatLng, nearestArea } from "./geo";

export interface Place extends LatLng {
  label: string;
}

const DEFAULT: Place = { lat: AREAS[0].lat, lng: AREAS[0].lng, label: "Bến Thành, TP. Hồ Chí Minh" };

interface LocationState {
  place: Place;
  /** false khi vẫn dùng vị trí mặc định, để giao diện nhắc người dùng chọn. */
  chosen: boolean;
  setPlace: (p: Place) => void;
}

export const useLocation = create<LocationState>()(
  persist((set) => ({ place: DEFAULT, chosen: false, setPlace: (place) => set({ place, chosen: true }) }), {
    name: "cn-location",
    skipHydration: true,
  }),
);

export function locateMe(): Promise<Place> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Trình duyệt này không hỗ trợ định vị. Hãy chọn khu vực trong danh sách."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const p = { lat: coords.latitude, lng: coords.longitude };
        resolve({ ...p, label: `Vị trí của bạn, gần ${nearestArea(p).name}` });
      },
      (e) =>
        reject(
          new Error(
            e.code === e.PERMISSION_DENIED
              ? "Bạn đang chặn quyền định vị. Hãy nhập địa chỉ hoặc chọn khu vực."
              : "Chưa lấy được vị trí. Hãy nhập địa chỉ hoặc chọn khu vực.",
          ),
        ),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60_000 },
    );
  });
}

/** Tìm địa chỉ bằng Nominatim. Chỉ gọi khi người dùng bấm tìm, đúng chính sách sử dụng của OSM. */
export async function geocode(query: string): Promise<Place[]> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.search = new URLSearchParams({
    q: query,
    format: "jsonv2",
    countrycodes: "vn",
    limit: "5",
    "accept-language": "vi",
  }).toString();
  const res = await fetch(url);
  if (!res.ok) throw new Error("Không tra được địa chỉ lúc này. Hãy chọn khu vực trong danh sách.");
  const rows: { lat: string; lon: string; display_name: string }[] = await res.json();
  return rows.map((r) => ({
    lat: Number(r.lat),
    lng: Number(r.lon),
    label: r.display_name.split(", ").slice(0, 3).join(", "),
  }));
}
