"use client";
import "maplibre-gl/dist/maplibre-gl.css";
import { setWorkerUrl } from "maplibre-gl";
import type { ReactNode, Ref } from "react";
import Map, {
  AttributionControl,
  type MapMouseEvent,
  type MapRef,
  NavigationControl,
  type ViewStateChangeEvent,
} from "react-map-gl/maplibre";
import { MAP_STYLE_URL } from "@/lib/config";

// File do scripts/copy-map-worker.mjs chép vào public.
setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

interface Props {
  ref?: Ref<MapRef>;
  bounds: [[number, number], [number, number]];
  label: string;
  children?: ReactNode;
  onClick?: (e: MapMouseEvent) => void;
  onMove?: (e: ViewStateChangeEvent) => void;
  onLoad?: () => void;
}

/** Khung bản đồ dùng chung. Luôn nạp qua next/dynamic (ssr: false) vì MapLibre cần WebGL. */
export function MapView({ ref, bounds, label, children, ...events }: Props) {
  return (
    <div role="region" aria-label={label} className="size-full bg-mist">
      <Map
        ref={ref}
        mapStyle={MAP_STYLE_URL}
        initialViewState={{ bounds, fitBoundsOptions: { padding: 24 } }}
        attributionControl={false}
        dragRotate={false}
        cooperativeGestures={false}
        style={{ width: "100%", height: "100%" }}
        {...events}
      >
        <NavigationControl showCompass={false} position="top-right" />
        <AttributionControl compact position="bottom-right" />
        {children}
      </Map>
    </div>
  );
}
