export interface LatLng {
  lat: number;
  lng: number;
}

/** Khoảng cách mặt cầu tính bằng mét, sai lệch dưới 0,5% so với ST_Distance(geography). */
export function distanceMeters(a: LatLng, b: LatLng) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6_371_008.8 * Math.asin(Math.sqrt(h));
}

/** Vòng tròn bán kính dạng GeoJSON. Toạ độ GeoJSON và MapLibre là [lng, lat]. */
export function circlePolygon(center: LatLng, radiusKm: number, steps = 72): GeoJSON.Feature {
  const dLat = radiusKm / 111.195;
  const dLng = dLat / Math.cos((center.lat * Math.PI) / 180);
  const ring = Array.from({ length: steps + 1 }, (_, i) => {
    const t = ((i % steps) / steps) * 2 * Math.PI;
    return [center.lng + dLng * Math.cos(t), center.lat + dLat * Math.sin(t)];
  });
  return { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [ring] } };
}

/** Khung nhìn chứa trọn vòng tròn: [[tây, nam], [đông, bắc]]. */
export function circleBounds(center: LatLng, radiusKm: number): [[number, number], [number, number]] {
  const dLat = radiusKm / 111.195;
  const dLng = dLat / Math.cos((center.lat * Math.PI) / 180);
  return [
    [center.lng - dLng, center.lat - dLat],
    [center.lng + dLng, center.lat + dLat],
  ];
}

export interface Area extends LatLng {
  name: string;
  city: string;
}

const area = (name: string, city: string, lat: number, lng: number): Area => ({ name, city, lat, lng });

/** Khu vực gợi ý khi người dùng không cho phép định vị. */
export const AREAS: Area[] = [
  area("Bến Thành", "TP. Hồ Chí Minh", 10.7725, 106.698),
  area("Tân Định", "TP. Hồ Chí Minh", 10.7893, 106.6903),
  area("Chợ Lớn", "TP. Hồ Chí Minh", 10.7525, 106.6605),
  area("Phú Mỹ Hưng", "TP. Hồ Chí Minh", 10.7295, 106.7205),
  area("Bình Thạnh", "TP. Hồ Chí Minh", 10.8035, 106.7105),
  area("Gò Vấp", "TP. Hồ Chí Minh", 10.8385, 106.6655),
  area("Tân Bình", "TP. Hồ Chí Minh", 10.8015, 106.6525),
  area("Thảo Điền", "TP. Hồ Chí Minh", 10.8035, 106.738),
  area("Thủ Đức", "TP. Hồ Chí Minh", 10.8505, 106.7555),
  area("Hoàn Kiếm", "Hà Nội", 21.0287, 105.8524),
  area("Cầu Giấy", "Hà Nội", 21.0362, 105.7906),
  area("Đống Đa", "Hà Nội", 21.0181, 105.8292),
  area("Hải Châu", "Đà Nẵng", 16.0607, 108.2208),
];

export function nearestArea(p: LatLng) {
  return AREAS.reduce((best, a) => (distanceMeters(p, a) < distanceMeters(p, best) ? a : best));
}
