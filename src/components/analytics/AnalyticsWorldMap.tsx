"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";

export type CountryStat = {
  key: string;
  events: number;
  sessions: number;
  visitors: number;
};

type GeoFeature = {
  type: "Feature";
  properties: { ISO_A2: string; NAME: string };
  geometry: {
    type: "Polygon" | "MultiPolygon";
    coordinates: number[][][] | number[][][][];
  };
};

type GeoCollection = {
  type: "FeatureCollection";
  features: GeoFeature[];
};

const WIDTH = 960;
const HEIGHT = 480;
const ZERO_FILL = "#F0F0F0";
const STROKE = "#FFFFFF";
const MIN_SCALE = 1;
const MAX_SCALE = 8;
const ZOOM_STEP = 1.35;

function project(lon: number, lat: number): [number, number] {
  const x = ((lon + 180) / 360) * WIDTH;
  const y = ((90 - lat) / 180) * HEIGHT;
  return [x, y];
}

function ringToPath(ring: number[][]): string {
  if (!ring.length) return "";
  const [x0, y0] = project(ring[0]![0]!, ring[0]![1]!);
  let d = `M${x0.toFixed(2)},${y0.toFixed(2)}`;
  for (let i = 1; i < ring.length; i++) {
    const [x, y] = project(ring[i]![0]!, ring[i]![1]!);
    d += `L${x.toFixed(2)},${y.toFixed(2)}`;
  }
  return `${d}Z`;
}

function geometryToPath(geometry: GeoFeature["geometry"]): string {
  if (geometry.type === "Polygon") {
    return (geometry.coordinates as number[][][])
      .map((ring) => ringToPath(ring))
      .join("");
  }
  return (geometry.coordinates as number[][][][])
    .map((poly) => poly.map((ring) => ringToPath(ring)).join(""))
    .join("");
}

function heatColor(t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const r = Math.round(240 - clamped * (240 - 34));
  const g = Math.round(240 - clamped * (240 - 34));
  const b = Math.round(240 - clamped * (240 - 34));
  return `rgb(${r},${g},${b})`;
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function clampPan(tx: number, ty: number, scale: number) {
  if (scale <= 1) return { tx: 0, ty: 0 };
  const maxX = (WIDTH * (scale - 1)) / 2;
  const maxY = (HEIGHT * (scale - 1)) / 2;
  return {
    tx: clamp(tx, -maxX, maxX),
    ty: clamp(ty, -maxY, maxY),
  };
}

export default function AnalyticsWorldMap({
  countries,
  selectedCountry,
  onSelectCountry,
}: {
  countries: CountryStat[];
  selectedCountry?: string | null;
  onSelectCountry?: (iso: string | null) => void;
}) {
  const [geo, setGeo] = useState<GeoCollection | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [hover, setHover] = useState<{
    iso: string;
    name: string;
    x: number;
    y: number;
  } | null>(null);
  const [scale, setScale] = useState(1);
  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originTx: number;
    originTy: number;
    moved: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const [dragging, setDragging] = useState(false);
  const transformRef = useRef({ scale: 1, tx: 0, ty: 0 });
  transformRef.current = { scale, tx, ty };

  useEffect(() => {
    let cancelled = false;
    void fetch("/geo/world-countries.json")
      .then((r) => r.json())
      .then((data: GeoCollection) => {
        if (!cancelled) setGeo(data);
      })
      .catch(() => {
        if (!cancelled) setGeo(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const byIso = useMemo(() => {
    const map = new Map<string, CountryStat>();
    for (const row of countries) {
      const iso = row.key.trim().toUpperCase();
      if (iso.length === 2) map.set(iso, row);
    }
    return map;
  }, [countries]);

  const maxLog = useMemo(() => {
    let max = 0;
    for (const row of byIso.values()) {
      max = Math.max(max, Math.log1p(row.events));
    }
    return max || 1;
  }, [byIso]);

  const paths = useMemo(() => {
    if (!geo) return [];
    return geo.features.map((feature) => {
      const iso = feature.properties.ISO_A2.toUpperCase();
      const name = feature.properties.NAME;
      const stat = byIso.get(iso);
      const t = stat ? Math.log1p(stat.events) / maxLog : 0;
      return {
        iso,
        name,
        d: geometryToPath(feature.geometry),
        fill: stat ? heatColor(t) : ZERO_FILL,
        events: stat?.events ?? 0,
      };
    });
  }, [geo, byIso, maxLog]);

  const selected = selectedCountry?.trim().toUpperCase() || null;
  const hoverStat = hover ? byIso.get(hover.iso) : null;
  const canZoomOut = scale > MIN_SCALE + 0.01;
  const canZoomIn = scale < MAX_SCALE - 0.01;

  const zoomAt = useCallback(
    (nextScale: number, clientX?: number, clientY?: number) => {
      const wrap = wrapRef.current;
      const prev = transformRef.current;
      const s = clamp(nextScale, MIN_SCALE, MAX_SCALE);
      if (!wrap) {
        const pan = clampPan(0, 0, s);
        setScale(s);
        setTx(pan.tx);
        setTy(pan.ty);
        return;
      }
      const rect = wrap.getBoundingClientRect();
      const cx = clientX != null ? clientX - rect.left : rect.width / 2;
      const cy = clientY != null ? clientY - rect.top : rect.height / 2;
      // Convert screen point → SVG viewBox coords under current transform
      const viewX =
        ((cx / rect.width) * WIDTH - WIDTH / 2 - prev.tx) / prev.scale +
        WIDTH / 2;
      const viewY =
        ((cy / rect.height) * HEIGHT - HEIGHT / 2 - prev.ty) / prev.scale +
        HEIGHT / 2;
      const nextTx = (cx / rect.width) * WIDTH - WIDTH / 2 - (viewX - WIDTH / 2) * s;
      const nextTy =
        (cy / rect.height) * HEIGHT - HEIGHT / 2 - (viewY - HEIGHT / 2) * s;
      const pan = clampPan(nextTx, nextTy, s);
      setScale(s);
      setTx(pan.tx);
      setTy(pan.ty);
    },
    [],
  );

  const resetView = useCallback(() => {
    setScale(1);
    setTx(0);
    setTy(0);
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const factor = event.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP;
      zoomAt(transformRef.current.scale * factor, event.clientX, event.clientY);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt, geo]);

  return (
    <div className="space-y-2">
      {selected ? (
        <p className="text-[12px] text-[#717171]">
          Filtered to{" "}
          <span className="font-semibold text-[#222222]">{selected}</span>
          {" · "}
          <button
            type="button"
            onClick={() => onSelectCountry?.(null)}
            className="font-semibold text-[#222222] underline-offset-2 hover:underline"
          >
            Clear
          </button>
        </p>
      ) : null}

      <div
        ref={wrapRef}
        className={`relative h-[220px] w-full overflow-hidden rounded-xl bg-[#F7F7F7] sm:h-[260px] ${
          dragging ? "cursor-grabbing" : scale > 1 ? "cursor-grab" : ""
        }`}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          if (scale <= 1) return;
          // Don't start pan from controls
          if ((event.target as HTMLElement).closest("[data-map-controls]")) {
            return;
          }
          dragRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            originTx: tx,
            originTy: ty,
            moved: false,
          };
          setDragging(true);
          (event.currentTarget as HTMLElement).setPointerCapture(
            event.pointerId,
          );
        }}
        onPointerMove={(event) => {
          const drag = dragRef.current;
          if (!drag || drag.pointerId !== event.pointerId) return;
          const wrap = wrapRef.current;
          if (!wrap) return;
          const rect = wrap.getBoundingClientRect();
          const dx = ((event.clientX - drag.startX) / rect.width) * WIDTH;
          const dy = ((event.clientY - drag.startY) / rect.height) * HEIGHT;
          if (Math.abs(dx) + Math.abs(dy) > 2) drag.moved = true;
          const pan = clampPan(drag.originTx + dx, drag.originTy + dy, scale);
          setTx(pan.tx);
          setTy(pan.ty);
        }}
        onPointerUp={(event) => {
          const drag = dragRef.current;
          if (!drag || drag.pointerId !== event.pointerId) return;
          if (drag.moved) suppressClickRef.current = true;
          dragRef.current = null;
          setDragging(false);
          try {
            (event.currentTarget as HTMLElement).releasePointerCapture(
              event.pointerId,
            );
          } catch {
            /* already released */
          }
        }}
        onPointerCancel={() => {
          dragRef.current = null;
          setDragging(false);
        }}
      >
        {!geo ? (
          <div className="flex h-full items-center justify-center text-[12px] text-[#717171]">
            Loading…
          </div>
        ) : (
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="h-full w-full touch-none"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label="Visitors by country. Scroll or use controls to zoom."
          >
            <g
              transform={`translate(${WIDTH / 2 + tx} ${HEIGHT / 2 + ty}) scale(${scale}) translate(${-WIDTH / 2} ${-HEIGHT / 2})`}
            >
              {paths.map((country) => {
                const isSelected = selected === country.iso;
                return (
                  <path
                    key={country.iso}
                    d={country.d}
                    fill={country.fill}
                    stroke={isSelected ? "#222222" : STROKE}
                    strokeWidth={(isSelected ? 1.1 : 0.3) / Math.max(scale, 1)}
                    className="cursor-pointer hover:opacity-90"
                    role="button"
                    tabIndex={0}
                    aria-label={`${country.name}: ${country.events} events`}
                    onClick={() => {
                      if (suppressClickRef.current) {
                        suppressClickRef.current = false;
                        return;
                      }
                      onSelectCountry?.(isSelected ? null : country.iso);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onSelectCountry?.(isSelected ? null : country.iso);
                      }
                    }}
                    onMouseEnter={(event) => {
                      const rect = wrapRef.current?.getBoundingClientRect();
                      if (!rect) return;
                      setHover({
                        iso: country.iso,
                        name: country.name,
                        x: event.clientX - rect.left,
                        y: event.clientY - rect.top,
                      });
                    }}
                    onMouseMove={(event) => {
                      const rect = wrapRef.current?.getBoundingClientRect();
                      if (!rect) return;
                      setHover({
                        iso: country.iso,
                        name: country.name,
                        x: event.clientX - rect.left,
                        y: event.clientY - rect.top,
                      });
                    }}
                    onMouseLeave={() => setHover(null)}
                  />
                );
              })}
            </g>
          </svg>
        )}

        <div
          data-map-controls
          className="absolute right-2 bottom-2 z-20 flex items-center gap-1 rounded-lg border border-[#EBEBEB] bg-white/95 p-0.5 shadow-sm backdrop-blur-sm"
        >
          <button
            type="button"
            aria-label="Zoom out"
            disabled={!canZoomOut}
            onClick={() => zoomAt(scale / ZOOM_STEP)}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#222222] transition hover:bg-[#F7F7F7] disabled:opacity-35"
          >
            <Minus className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
          <button
            type="button"
            aria-label="Reset map view"
            disabled={scale <= 1.01 && Math.abs(tx) < 0.5 && Math.abs(ty) < 0.5}
            onClick={resetView}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#222222] transition hover:bg-[#F7F7F7] disabled:opacity-35"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
          <button
            type="button"
            aria-label="Zoom in"
            disabled={!canZoomIn}
            onClick={() => zoomAt(scale * ZOOM_STEP)}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#222222] transition hover:bg-[#F7F7F7] disabled:opacity-35"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </div>

        {hover && !dragging ? (
          <div
            className="pointer-events-none absolute z-10 rounded-lg border border-[#EBEBEB] bg-white px-2.5 py-1.5 shadow-sm"
            style={{
              left: Math.min(
                hover.x + 10,
                Math.max(8, (wrapRef.current?.clientWidth ?? 280) - 160),
              ),
              top: Math.max(6, hover.y - 40),
            }}
          >
            <p className="text-[12px] font-semibold text-[#222222]">
              {hover.name}
            </p>
            <p className="text-[11px] text-[#717171]">
              {(hoverStat?.events ?? 0).toLocaleString("en-GB")} events
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
