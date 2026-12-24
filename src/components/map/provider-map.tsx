"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { type MapRef, Marker } from "react-map-gl/maplibre";
import Supercluster from "supercluster";
import { lookOf } from "@/lib/categories";
import { circleBounds, type LatLng } from "@/lib/geo";
import type { Provider } from "@/lib/types";
import { cn } from "@/lib/utils";
import { MapView } from "./map-view";
import { RadiusCircle } from "./radius-circle";

interface Props {
  center: LatLng;
  radiusKm: number;
  providers: Provider[];
  category?: string;
  activeId?: string;
  onSelect: (id: string) => void;
}

export default function ProviderMap({
  center: { lat, lng },
  radiusKm,
  providers,
  category,
  activeId,
  onSelect,
}: Props) {
  const ref = useRef<MapRef>(null);
  const [zoom, setZoom] = useState(12);
  const [initialBounds] = useState(() => circleBounds({ lat, lng }, radiusKm));

  useEffect(() => {
    ref.current?.fitBounds(circleBounds({ lat, lng }, radiusKm), { padding: 24, duration: 500 });
  }, [lat, lng, radiusKm]);

  const index = useMemo(() => {
    const sc = new Supercluster<{ provider: Provider }>({ radius: 52, maxZoom: 16 });
    sc.load(
      providers.map((provider) => ({
        type: "Feature",
        properties: { provider },
        geometry: { type: "Point", coordinates: [provider.lng, provider.lat] },
      })),
    );
    return sc;
  }, [providers]);
  // Phạm vi tìm tối đa 20 km nên gom cụm trên toàn bộ điểm, không cần cắt theo khung nhìn.
  const points = useMemo(() => index.getClusters([-180, -85, 180, 85], Math.floor(zoom)), [index, zoom]);

  return (
    <MapView ref={ref} bounds={initialBounds} label="Bản đồ thợ quanh bạn" onMove={(e) => setZoom(e.viewState.zoom)}>
      <RadiusCircle center={{ lat, lng }} radiusKm={radiusKm} />
      <Marker longitude={lng} latitude={lat}>
        <span
          role="img"
          aria-label="Vị trí tìm kiếm"
          className="block size-4 rounded-full border-3 border-white bg-urgent outline-2 outline-urgent"
        />
      </Marker>
      {points.map((point) => {
        const [pLng, pLat] = point.geometry.coordinates;
        if ("cluster" in point.properties) {
          const { cluster_id: id, point_count: count } = point.properties;
          return (
            <Marker key={`c${id}`} longitude={pLng} latitude={pLat}>
              <button
                type="button"
                aria-label={`Phóng to cụm ${count} thợ`}
                onClick={() =>
                  ref.current?.easeTo({
                    center: [pLng, pLat],
                    zoom: Math.min(17, index.getClusterExpansionZoom(id) + 0.2),
                    duration: 400,
                  })
                }
                className="flex size-11 items-center justify-center rounded-full border-3 border-white bg-primary font-semibold text-white shadow-card"
              >
                {count}
              </button>
            </Marker>
          );
        }
        const p = (point.properties as { provider: Provider }).provider;
        const look = lookOf(category && p.categories.includes(category) ? category : p.categories[0]);
        const active = p.id === activeId;
        return (
          <Marker key={p.id} longitude={pLng} latitude={pLat} anchor="bottom" style={{ zIndex: active ? 2 : 1 }}>
            <button
              type="button"
              aria-label={`${p.name}${p.onDuty ? ", đang trực" : ""}`}
              aria-pressed={active}
              onClick={() => onSelect(p.id)}
              className={cn(
                "relative flex size-10 items-center justify-center rounded-full border-2 shadow-card transition-transform",
                active && "scale-130",
                !p.onDuty && "opacity-65",
              )}
              style={{ backgroundColor: "#1d1d29", color: "#fff", borderColor: active ? "#ff4b4b" : "#fff" }}
            >
              <look.icon className="size-5" aria-hidden />
              {p.onDuty && (
                <span className="absolute -top-0.5 -right-0.5 size-3.5 rounded-full border-2 border-white bg-duty" />
              )}
            </button>
          </Marker>
        );
      })}
    </MapView>
  );
}
