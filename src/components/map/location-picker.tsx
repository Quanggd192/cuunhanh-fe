"use client";
import { useEffect, useRef, useState } from "react";
import { type MapRef, Marker } from "react-map-gl/maplibre";
import { circleBounds, type LatLng } from "@/lib/geo";
import { MapView } from "./map-view";
import { RadiusCircle } from "./radius-circle";

/** Bấm lên bản đồ hoặc kéo ghim để đặt vị trí. Không truyền onChange thì chỉ xem. */
export default function LocationPicker({
  value: { lat, lng },
  radiusKm,
  onChange,
}: {
  value: LatLng;
  radiusKm?: number;
  onChange?: (p: LatLng) => void;
}) {
  const ref = useRef<MapRef>(null);
  const zoomKm = radiusKm ?? 1;
  const [initialBounds] = useState(() => circleBounds({ lat, lng }, zoomKm));

  useEffect(() => {
    ref.current?.fitBounds(circleBounds({ lat, lng }, zoomKm), { padding: 24, duration: 400 });
  }, [lat, lng, zoomKm]);

  return (
    <MapView
      ref={ref}
      bounds={initialBounds}
      label={onChange ? "Bản đồ chọn vị trí" : "Bản đồ vị trí"}
      onClick={onChange && ((e) => onChange({ lat: e.lngLat.lat, lng: e.lngLat.lng }))}
    >
      {radiusKm && <RadiusCircle center={{ lat, lng }} radiusKm={radiusKm} />}
      <Marker
        longitude={lng}
        latitude={lat}
        color="#d81616"
        draggable={!!onChange}
        onDragEnd={(e) => onChange?.({ lat: e.lngLat.lat, lng: e.lngLat.lng })}
      />
    </MapView>
  );
}
