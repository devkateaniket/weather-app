const STORAGE_KEY = "aura-weather-last-location-query";
const RESOLVED_KEY = "aura-weather-resolved-place";

/** True when the string is a lat,lon pair (as used by WeatherAPI / GPS), not a place name. */
export function looksLikeLatLonQuery(s: string): boolean {
  const compact = s.replace(/\s/g, "");
  const m = /^(-?\d+\.?\d*),(-?\d+\.?\d*)$/.exec(compact);
  if (!m) return false;
  const lat = parseFloat(m[1]);
  const lon = parseFloat(m[2]);
  return (
    !Number.isNaN(lat) &&
    !Number.isNaN(lon) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lon) <= 180
  );
}

/** Stored profile field that is actually a coordinate (bad legacy data from splitting lat,lon). */
export function looksLikeNumericCoordinate(value: string): boolean {
  const t = value.trim();
  if (!t || !/^-?\d+\.\d+$/.test(t)) return false;
  const n = parseFloat(t);
  return !Number.isNaN(n) && Math.abs(n) <= 180;
}

/** Persist the active weather location query for API calls (city name or lat,lon). */
export function persistLastLocationQuery(q: string): void {
  const t = q.trim();
  if (!t) return;
  try {
    localStorage.setItem(STORAGE_KEY, t);
  } catch {
    /* private mode / quota */
  }
}

export function readLastLocationQuery(fallback = ""): string {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v?.trim() || fallback;
  } catch {
    return fallback;
  }
}

/** Human-readable place from the last successful weather response (never lat,lon). */
export function persistResolvedPlace(city: string, country: string): void {
  const c = city.trim();
  const co = country.trim();
  if (!c && !co) return;
  try {
    localStorage.setItem(RESOLVED_KEY, JSON.stringify({ city: c, country: co }));
  } catch {
    /* ignore */
  }
}

export function readResolvedPlace(): { city: string; country: string } | null {
  try {
    const raw = localStorage.getItem(RESOLVED_KEY);
    if (!raw) return null;
    const o = JSON.parse(raw) as { city?: string; country?: string };
    const city = typeof o.city === "string" ? o.city.trim() : "";
    const country = typeof o.country === "string" ? o.country.trim() : "";
    if (!city && !country) return null;
    return { city, country };
  } catch {
    return null;
  }
}

/** Default location string for UI: resolved place name, else last query if not coordinates. */
export function readDefaultLocationQuery(fallback: string): string {
  const r = readResolvedPlace();
  if (r?.city && r?.country) return `${r.city}, ${r.country}`;
  const q = readLastLocationQuery("");
  if (q && !looksLikeLatLonQuery(q)) return q;
  return fallback;
}

/** Split "City, Country" or "City, Region, Country" into city + country for profile fields. */
export function parseLocationQuery(query: string): { city: string; country: string } {
  const t = query.trim();
  if (!t) return { city: "", country: "" };
  if (looksLikeLatLonQuery(t)) return { city: "", country: "" };
  const idx = t.indexOf(",");
  if (idx === -1) return { city: t, country: "" };
  return {
    city: t.slice(0, idx).trim(),
    country: t.slice(idx + 1).trim(),
  };
}
