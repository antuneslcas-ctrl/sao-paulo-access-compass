import { useEffect, useRef, useState } from "react";
import type * as Leaflet from "leaflet";

import {
  CATEGORY_ICONS,
  CATEGORY_LABELS,
  CITY_BOUNDS,
  STATUS_LABELS,
  type AccessPoint,
} from "@/data/accessibility";

/**
 * Leaflet is browser-only, so it is loaded with a dynamic import after
 * hydration instead of a top-level import: a static import would be evaluated
 * during SSR, where `window` does not exist.
 */
type LeafletModule = typeof Leaflet;

function markerClass(point: AccessPoint): string {
  return `acc-marker acc-marker--${point.status}`;
}

function popupHtml(point: AccessPoint): string {
  return `
    <strong style="font-size:14px">${point.name}</strong>
    <div style="margin-top:4px;font-size:12px;opacity:.75">${CATEGORY_ICONS[point.category]} ${CATEGORY_LABELS[point.category]} · ${point.address}</div>
    <div style="margin-top:8px;font-size:12px">${point.notes}</div>
    <div style="margin-top:8px;font-size:12px;font-weight:700">
      ${STATUS_LABELS[point.status]} · nota ${point.score}/100
    </div>
  `;
}

export function AccessMap({
  points,
  height = "h-[520px]",
}: {
  points: readonly AccessPoint[];
  height?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<Leaflet.Map | null>(null);
  const markersRef = useRef<Leaflet.LayerGroup | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      let leaflet: LeafletModule;
      try {
        leaflet = await import("leaflet");
      } catch {
        if (!cancelled) setFailed(true);
        return;
      }
      if (cancelled || !containerRef.current) return;

      if (!mapRef.current) {
        const map = leaflet.map(containerRef.current, {
          center: CITY_BOUNDS.center,
          zoom: CITY_BOUNDS.zoom,
          scrollWheelZoom: false,
          attributionControl: true,
        });
        leaflet
          .tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap contributors',
          })
          .addTo(map);
        mapRef.current = map;
        markersRef.current = leaflet.layerGroup().addTo(map);
      }

      const map = mapRef.current;
      const group = markersRef.current;
      if (!map || !group) return;

      group.clearLayers();
      for (const point of points) {
        const marker = leaflet.marker([point.lat, point.lng], {
          title: point.name,
          alt: `${point.name} — situação ${STATUS_LABELS[point.status]}`,
          icon: leaflet.divIcon({
            className: "",
            html: `<div class="${markerClass(point)}" aria-hidden="true">${CATEGORY_ICONS[point.category]}</div>`,
            iconSize: [30, 30],
            iconAnchor: [15, 15],
            popupAnchor: [0, -16],
          }),
        });
        marker.bindPopup(popupHtml(point), { maxWidth: 280 });
        marker.addTo(group);
      }

      // Frame the result set: a filtered list should not stay zoomed out.
      const first = points[0];
      if (points.length === 1 && first) {
        map.setView([first.lat, first.lng], 16, { animate: true });
      } else if (points.length > 1) {
        const bounds = leaflet.latLngBounds(
          points.map((point) => [point.lat, point.lng] as [number, number]),
        );
        map.fitBounds(bounds, { padding: [56, 56], maxZoom: 15, animate: true });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [points]);

  useEffect(() => {
    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
      markersRef.current = null;
    };
  }, []);

  if (failed) {
    return (
      <div
        className={`flex ${height} items-center justify-center rounded-xl border border-dashed border-border bg-surface-2 p-8 text-center text-sm text-muted-foreground`}
      >
        O mapa não pôde ser carregado nesta sessão. A lista de pontos continua disponível abaixo.
      </div>
    );
  }

  return (
    <div className={`relative ${height} overflow-hidden rounded-xl border border-border shadow-sm`}>
      <div ref={containerRef} className="h-full w-full" role="application" aria-label="Mapa de acessibilidade urbana" />
      <p className="pointer-events-none absolute right-3 bottom-2 z-[500] rounded bg-card/90 px-2 py-1 text-[11px] text-muted-foreground">
        Role com Ctrl + roda do mouse para aproximar
      </p>
    </div>
  );
}
