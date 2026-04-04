const API_KEY = "86bb4981ae3b480b86a84834260404";
const BASE_URL = "https://api.weatherapi.com/v1";

export interface ApiCurrentWeather {
  location: {
    name: string;
    region: string;
    country: string;
    lat: number;
    lon: number;
    tz_id: string;
    localtime_epoch: number;
    localtime: string;
  };
  current: {
    temp_c: number;
    temp_f: number;
    feelslike_c: number;
    feelslike_f: number;
    condition: { text: string; icon: string; code: number };
    wind_kph: number;
    wind_dir: string;
    pressure_mb: number;
    humidity: number;
    vis_km: number;
    uv: number;
    precip_mm: number;
  };
}

export interface ApiForecastDay {
  date: string;
  day: {
    maxtemp_c: number;
    mintemp_c: number;
    condition: { text: string; icon: string; code: number };
  };
  astro: {
    sunrise: string;
    sunset: string;
  };
  hour: Array<{
    time: string;
    temp_c: number;
    condition: { text: string; icon: string; code: number };
  }>;
}

export interface ApiForecastResponse {
  location: ApiCurrentWeather["location"];
  current: ApiCurrentWeather["current"];
  forecast: {
    forecastday: ApiForecastDay[];
  };
  alerts?: {
    alert: Array<{
      headline: string;
      severity: string;
      event: string;
      desc: string;
      effective: string;
      expires: string;
    }>;
  };
}

export interface ApiSearchResult {
  id: number;
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
}

export async function fetchForecast(query: string, days = 7): Promise<ApiForecastResponse> {
  const res = await fetch(
    `${BASE_URL}/forecast.json?key=${API_KEY}&q=${encodeURIComponent(query)}&days=${days}&alerts=yes&aqi=no`
  );
  if (!res.ok) throw new Error(`Weather API error: ${res.status}`);
  return res.json();
}

export async function searchCities(query: string): Promise<ApiSearchResult[]> {
  if (!query || query.length < 2) return [];
  const res = await fetch(
    `${BASE_URL}/search.json?key=${API_KEY}&q=${encodeURIComponent(query)}`
  );
  if (!res.ok) throw new Error(`Search API error: ${res.status}`);
  return res.json();
}

// Map weather condition codes to our icon types
type WeatherIconType = "sun" | "cloud-sun" | "cloud" | "cloud-rain" | "cloud-snow" | "cloud-lightning";

export function mapConditionToIcon(code: number): WeatherIconType {
  // https://www.weatherapi.com/docs/weather_conditions.json
  if (code === 1000) return "sun";
  if (code === 1003) return "cloud-sun";
  if ([1006, 1009, 1030, 1135, 1147].includes(code)) return "cloud";
  if ([1063, 1150, 1153, 1168, 1171, 1180, 1183, 1186, 1189, 1192, 1195, 1198, 1201, 1240, 1243, 1246].includes(code)) return "cloud-rain";
  if ([1066, 1069, 1072, 1114, 1117, 1204, 1207, 1210, 1213, 1216, 1219, 1222, 1225, 1237, 1249, 1252, 1255, 1258, 1261, 1264].includes(code)) return "cloud-snow";
  if ([1087, 1273, 1276, 1279, 1282].includes(code)) return "cloud-lightning";
  return "cloud";
}

// Transform API response to our app's data shapes
import type { WeatherData, ForecastDay, HourlyForecast as HourlyType, SavedLocation } from "./weatherData";

export function transformCurrentWeather(data: ApiForecastResponse): WeatherData {
  const { location, current } = data;
  const today = data.forecast.forecastday[0];
  const now = new Date(location.localtime);
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  return {
    city: location.name,
    country: location.country,
    date: `${dayNames[now.getDay()]}, ${now.getDate()} ${monthNames[now.getMonth()]} ${now.getFullYear()}`,
    temperature: Math.round(current.temp_c),
    feelsLike: Math.round(current.feelslike_c),
    condition: current.condition.text,
    conditionIcon: mapConditionToIcon(current.condition.code),
    humidity: current.humidity,
    windSpeed: current.wind_kph,
    windDirection: current.wind_dir,
    pressure: current.pressure_mb,
    visibility: current.vis_km,
    uvIndex: current.uv,
    sunrise: today?.astro.sunrise || "N/A",
    sunset: today?.astro.sunset || "N/A",
    rainfall: current.precip_mm,
  };
}

export function transformForecast(data: ApiForecastResponse): ForecastDay[] {
  const dayLabels = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  return data.forecast.forecastday.map((d) => {
    const date = new Date(d.date + "T00:00:00");
    return {
      day: dayLabels[date.getDay()],
      icon: mapConditionToIcon(d.day.condition.code),
      high: Math.round(d.day.maxtemp_c),
      low: Math.round(d.day.mintemp_c),
      condition: d.day.condition.text,
    };
  });
}

export function transformHourly(data: ApiForecastResponse): HourlyType[] {
  const now = new Date(data.location.localtime);
  const currentHour = now.getHours();
  const allHours = data.forecast.forecastday.flatMap((d) => d.hour);
  
  // Find hours from current hour onwards
  const upcoming = allHours.filter((h) => {
    const hDate = new Date(h.time);
    return hDate >= now || hDate.getHours() === currentHour;
  }).slice(0, 8);

  return upcoming.map((h, i) => {
    const hDate = new Date(h.time);
    const hour = hDate.getHours();
    const ampm = hour >= 12 ? "PM" : "AM";
    const h12 = hour % 12 || 12;
    return {
      time: i === 0 ? "Now" : `${h12}${ampm}`,
      temp: Math.round(h.temp_c),
      icon: mapConditionToIcon(h.condition.code),
    };
  });
}

export function transformToSavedLocation(data: ApiForecastResponse): SavedLocation {
  return {
    city: data.location.name,
    country: data.location.country,
    temp: Math.round(data.current.temp_c),
    icon: mapConditionToIcon(data.current.condition.code),
  };
}
