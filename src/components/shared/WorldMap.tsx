"use client";

import { useState } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from "react-simple-maps";
import { useLocale, useTranslations } from "next-intl";
import { Icon } from "@/components/ui/icons";
import { visitedPlaces, mapConfig, type VisitedPlace } from "@/data/map";
import type { Locale } from "@/data/brand";

const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const PRIMARY = "#9f3fff";
const SECONDARY = "#FFB23F";

export function WorldMap() {
  const locale = useLocale() as Locale;
  const t = useTranslations("home.map");
  const [activePlace, setActivePlace] = useState<VisitedPlace | null>(null);
  const [position, setPosition] = useState<{ coordinates: [number, number]; zoom: number }>({
    coordinates: mapConfig.hq.coords,
    zoom: 1,
  });

  const hq = mapConfig.hq;

  return (
    <div className="relative w-full overflow-hidden rounded-[40px] border border-gray-100 bg-white shadow-lg">
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{ scale: 4500 }}
        style={{ width: "100%", height: "auto", background: "#ffffff" }}
      >
        <ZoomableGroup
          center={position.coordinates}
          zoom={position.zoom}
          onMoveEnd={({ coordinates, zoom }) => setPosition({ coordinates, zoom })}
          minZoom={1}
          maxZoom={10}
        >
          {/* Pure white world map */}
          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              geographies.map((geo) => (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill="#ffffff"
                  stroke="#cbd5e1"
                  strokeWidth={0.8}
                  style={{
                    default: { outline: "none" } as React.CSSProperties,
                    hover: { outline: "none", fill: "#f8fafc" } as React.CSSProperties,
                    pressed: { outline: "none" } as React.CSSProperties,
                  }}
                />
              ))
            }
          </Geographies>

          {/* Visited places (6 points) */}
          {visitedPlaces.map((place) => (
            <Marker
              key={place.id}
              coordinates={place.coords}
              onClick={() => setActivePlace(place)}
              style={{ outline: "none", cursor: "pointer" } as React.CSSProperties}
            >
              <g style={{ outline: "none" } as React.CSSProperties}>
                <circle r={8} fill={SECONDARY} opacity={0.3} />
                <circle r={5} fill={PRIMARY} />
              </g>
            </Marker>
          ))}

          {/* HQ marker — ring with transparent center so visited points show through */}
          <Marker
            key="hq"
            coordinates={hq.coords}
            onClick={() => setActivePlace(hq)}
            style={{ outline: "none", cursor: "pointer" } as React.CSSProperties}
          >
            <g style={{ outline: "none" } as React.CSSProperties}>
              {/* Outer ring */}
              <circle r={16} fill="none" stroke={PRIMARY} strokeWidth={3} />
              {/* Inner ring */}
              <circle r={10} fill="none" stroke={PRIMARY} strokeWidth={2} opacity={0.5} />
              {/* Center dot (small, so you can see through it) */}
              <circle r={2} fill={PRIMARY} />
            </g>
          </Marker>
        </ZoomableGroup>
      </ComposableMap>

      {/* Info Panel */}
      {activePlace && (
        <div className="absolute bottom-4 left-4 z-20 max-w-[240px] rounded-2xl border border-gray-100 bg-white p-4 shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h4 className="text-base font-bold text-dark">
                {activePlace.isHq ? t("ourLocation") : t(activePlace.nameKey)}
              </h4>
              <p className="mt-1 text-xs text-gray-500">
                {activePlace.isHq
                  ? locale === "ar"
                    ? "المقر الرئيسي للقافلة"
                    : "Siège principal de la caravane"
                  : locale === "ar"
                  ? "موقع تم زيارته"
                  : "Lieu visité"}
              </p>
            </div>
            <button
              onClick={() => setActivePlace(null)}
              className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-gray-200 hover:text-dark"
              aria-label="Close"
            >
              <Icon name="close" className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Zoom controls */}
      <div className="absolute right-4 top-4 z-10 flex flex-col gap-2">
        <button
          onClick={() => setPosition((p) => ({ ...p, zoom: Math.min(p.zoom + 1, 10) }))}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition hover:bg-gray-50"
          aria-label="Zoom in"
        >
          <Icon name="plus" className="h-5 w-5 text-dark" />
        </button>
        <button
          onClick={() => setPosition((p) => ({ ...p, zoom: Math.max(p.zoom - 1, 1) }))}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition hover:bg-gray-50"
          aria-label="Zoom out"
        >
          <Icon name="minus" className="h-5 w-5 text-dark" />
        </button>
      </div>
    </div>
  );
}