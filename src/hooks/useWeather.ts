import { useQuery, useQueries } from "@tanstack/react-query";
import {
  fetchForecast,
  transformCurrentWeather,
  transformForecast,
  transformToSavedLocation,
  type ApiForecastResponse,
} from "@/lib/weatherApi";
import type { WeatherData, ForecastDay, HourlyForecast, SavedLocation } from "@/lib/weatherData";

export type WeatherQueryData = {
  raw: ApiForecastResponse;
  current: WeatherData;
  forecast: ForecastDay[];
  location: SavedLocation;
  alerts: NonNullable<NonNullable<ApiForecastResponse["alerts"]>["alert"]>;
  mapLocation: {
    lat: number;
    lon: number;
    name: string;
    country: string;
  };
};

export function useWeatherData(city: string, days: number = 7) {
  return useQuery({
    queryKey: ["weather", city, days],
    queryFn: () => fetchForecast(city, days),
    enabled: !!city,
    staleTime: 5 * 60 * 1000, // 5 min cache
    retry: 2,
    select: (data): WeatherQueryData => ({
      raw: data,
      current: transformCurrentWeather(data),
      forecast: transformForecast(data),
      location: transformToSavedLocation(data),
      alerts: data.alerts?.alert || [],
      mapLocation: {
        lat: data.location.lat,
        lon: data.location.lon,
        name: data.location.name,
        country: data.location.country,
      },
    }),
  });
}

/** Fixed hook count: useQueries supports a dynamic list of cities without violating Rules of Hooks. */
export function useMultiCityWeather(cities: string[]) {
  return useQueries({
    queries: cities.map((city) => ({
      queryKey: ["weather-location", city] as const,
      queryFn: () => fetchForecast(city, 1),
      enabled: !!city.trim(),
      staleTime: 10 * 60 * 1000,
      select: (data: ApiForecastResponse) => transformToSavedLocation(data),
    })),
  });
}
