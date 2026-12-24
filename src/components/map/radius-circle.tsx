"use client";
import { useMemo } from "react";
import { Layer, Source } from "react-map-gl/maplibre";
import { circlePolygon, type LatLng } from "@/lib/geo";

export function RadiusCircle({ center: { lat, lng }, radiusKm }: { center: LatLng; radiusKm: number }) {
  const data = useMemo(() => circlePolygon({ lat, lng }, radiusKm), [lat, lng, radiusKm]);
  return (
    <Source id="radius" type="geojson" data={data}>
      <Layer id="radius-fill" type="fill" paint={{ "fill-color": "#d81616", "fill-opacity": 0.08 }} />
      <Layer id="radius-line" type="line" paint={{ "line-color": "#d81616", "line-width": 2 }} />
    </Source>
  );
}
