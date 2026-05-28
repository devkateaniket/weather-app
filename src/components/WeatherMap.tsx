import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import { Sun } from "lucide-react";
import { fixLeafletDefaultIcons } from "@/lib/leafletIconFix";

fixLeafletDefaultIcons();

/**
 * RainViewer 256px radar tiles stop before street-level zoom. At unsupported z they return
 * placeholder PNGs that say “Zoom Level Not Supported” — so we must never request those levels.
 */
const RADAR_MAX_ZOOM = 5;
const RADAR_MIN_NATIVE_ZOOM = 2;

function MapResizeFix() {
  const map = useMap();
  useEffect(() => {
    const t = window.setTimeout(() => map.invalidateSize(), 120);
    const ro = new ResizeObserver(() => map.invalidateSize());
    const el = map.getContainer();
    ro.observe(el);
    return () => {
      window.clearTimeout(t);
      ro.disconnect();
    };
  }, [map]);
  return null;
}

/** Only mount RainViewer while map zoom ≤ RADAR_MAX_ZOOM so bad tiles are never requested. */
function RainViewerRadarLayer({
  url,
  onRadarActiveChange,
}: {
  url: string;
  onRadarActiveChange?: (active: boolean) => void;
}) {
  const map = useMap();
  const [zoom, setZoom] = useState(() => Math.round(map.getZoom()));

  const active = zoom <= RADAR_MAX_ZOOM;

  useEffect(() => {
    onRadarActiveChange?.(active);
  }, [active, onRadarActiveChange]);

  useMapEvents({
    zoom: () => setZoom(Math.round(map.getZoom())),
    zoomend: () => setZoom(Math.round(map.getZoom())),
  });

  useEffect(() => {
    setZoom(Math.round(map.getZoom()));
  }, [map]);

  if (!active) return null;

  return (
    <TileLayer
      url={url}
      attribution='Radar: <a href="https://www.rainviewer.com/">RainViewer</a>'
      opacity={0.55}
      zIndex={10}
      minNativeZoom={RADAR_MIN_NATIVE_ZOOM}
      maxNativeZoom={RADAR_MAX_ZOOM}
    />
  );
}

function uvBand(uv: number): { title: string; desc: string; widthPct: number } {
  if (uv <= 2) {
    return {
      title: "Low",
      desc: "Minimal risk. You can stay outside without protection for short periods.",
      widthPct: 20,
    };
  }
  if (uv <= 5) {
    return {
      title: "Moderate risk",
      desc: "Safe outdoors with sunscreen and shade during midday hours.",
      widthPct: 45,
    };
  }
  if (uv <= 7) {
    return {
      title: "High",
      desc: "Reduce time in the sun 11:00–15:00. Wear SPF, hat, and sunglasses.",
      widthPct: 65,
    };
  }
  if (uv <= 10) {
    return {
      title: "Very high",
      desc: "Minimize sun exposure. Protection essential if you go outside.",
      widthPct: 85,
    };
  }
  return {
    title: "Extreme",
    desc: "Avoid sun exposure during peak hours. Full protection required.",
    widthPct: 100,
  };
}

interface RainViewerMeta {
  radar?: { past?: Array<{ time: number }> };
}

async function fetchLatestRadarTime(): Promise<number | null> {
  const res = await fetch("https://api.rainviewer.com/public/weather-maps.json");
  if (!res.ok) return null;
  const data = (await res.json()) as RainViewerMeta;
  const past = data.radar?.past;
  if (!past?.length) return null;
  return past[past.length - 1].time;
}

export interface WeatherMapProps {
  lat: number;
  lon: number;
  city: string;
  country: string;
  uvIndex: number;
  isDark?: boolean;
}

const WeatherMap = ({ lat, lon, city, country, uvIndex, isDark = false }: WeatherMapProps) => {
  const [mounted, setMounted] = useState(false);
  const [radarLayerActive, setRadarLayerActive] = useState(true);
  useEffect(() => setMounted(true), []);

  const { data: radarTime } = useQuery({
    queryKey: ["rainviewer-radar-time"],
    queryFn: fetchLatestRadarTime,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const radarUrl = useMemo(() => {
    if (!radarTime) return null;
    // 512px tiles + variant 4: better coverage than 256/2 for mid–high zoom without error tiles
    return `https://tilecache.rainviewer.com/v2/radar/${radarTime}/512/{z}/{x}/{y}/4/1_1.png`;
  }, [radarTime]);

  const uv = uvBand(uvIndex);

  const baseAttribution =
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
  const baseUrl = isDark
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

  const valid =
    typeof lat === "number" &&
    typeof lon === "number" &&
    !Number.isNaN(lat) &&
    !Number.isNaN(lon) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lon) <= 180;

  return (
    <div className="animate-fade-in-up animation-delay-300">
      <h2 className="text-lg font-bold text-foreground mb-3">Weather Map</h2>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="lg:col-span-2 glass-card rounded-2xl overflow-hidden relative h-64 lg:min-h-[280px] isolate">
          {mounted && valid ? (
            <MapContainer
              key={`${lat.toFixed(4)}-${lon.toFixed(4)}`}
              center={[lat, lon]}
              zoom={8}
              minZoom={3}
              maxZoom={18}
              scrollWheelZoom
              className="h-full w-full min-h-[256px] z-0 [&_.leaflet-control-attribution]:text-[10px] [&_.leaflet-control-attribution]:bg-background/80"
            >
              <MapResizeFix />
              <TileLayer attribution={baseAttribution} url={baseUrl} />
              {radarUrl ? (
                <RainViewerRadarLayer url={radarUrl} onRadarActiveChange={setRadarLayerActive} />
              ) : null}
              <Marker position={[lat, lon]}>
                <Popup>
                  <span className="text-sm font-medium">
                    {city}, {country}
                  </span>
                </Popup>
              </Marker>
            </MapContainer>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-muted/40">
              <p className="text-sm text-muted-foreground">Loading map…</p>
            </div>
          )}
          <div className="absolute top-3 left-3 z-[500] pointer-events-none max-w-[min(100%,14rem)]">
            <span
              className={`inline-flex flex-col gap-0.5 px-3 py-1.5 rounded-xl text-xs font-medium ${
                radarUrl && radarLayerActive
                  ? "bg-destructive/90 text-destructive-foreground"
                  : radarUrl
                    ? "bg-muted/95 text-muted-foreground border border-border"
                    : "bg-primary/90 text-primary-foreground"
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    radarUrl && radarLayerActive
                      ? "bg-destructive-foreground animate-pulse"
                      : "bg-current opacity-70"
                  }`}
                />
                {radarUrl && radarLayerActive
                  ? "Live Precipitation"
                  : radarUrl
                    ? "Radar: zoom out"
                    : "Location map"}
              </span>
              {radarUrl && !radarLayerActive ? (
                <span className="text-[10px] font-normal opacity-90 pl-4 leading-tight">
                  Precipitation layer hides when zoomed in past street level (RainViewer limit).
                </span>
              ) : null}
            </span>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 weather-gradient text-primary-foreground flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <Sun size={28} />
            <span className="text-xs font-medium bg-primary-foreground/20 px-2.5 py-1 rounded-full">
              UV Index {uvIndex}
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-xl font-bold">{uv.title}</h3>
            <p className="text-sm opacity-90 mt-1">{uv.desc}</p>
          </div>
          <div className="mt-4">
            <div className="w-full h-2 rounded-full bg-primary-foreground/20">
              <div
                className="h-2 rounded-full bg-primary-foreground/80 transition-all duration-500"
                style={{ width: `${uv.widthPct}%` }}
              />
            </div>
            <div className="flex justify-between text-xs mt-1 opacity-75">
              <span>LOW</span>
              <span>HIGH</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeatherMap;
