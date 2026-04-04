import { useQuery } from "@tanstack/react-query";
import {
  fetchForecast,
  transformCurrentWeather,
  transformForecast,
  transformHourly,
  transformToSavedLocation,
} from "@/lib/weatherApi";
import type { WeatherData, ForecastDay, HourlyForecast, SavedLocation } from "@/lib/weatherData";

export function useWeatherData(city: string) {
  return useQuery({
    queryKey: ["weather", city],
    queryFn: () => fetchForecast(city, 7),
    enabled: !!city,
    staleTime: 5 * 60 * 1000, // 5 min cache
    retry: 2,
    select: (data) => ({
      current: transformCurrentWeather(data),
      forecast: transformForecast(data),
      hourly: transformHourly(data),
      location: transformToSavedLocation(data),
      alerts: data.alerts?.alert || [],
    }),
  });
}

export function useMultiCityWeather(cities: string[]) {
  return cities.map((city) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useQuery({
      queryKey: ["weather-location", city],
      queryFn: () => fetchForecast(city, 1),
      staleTime: 10 * 60 * 1000,
      select: (data) => transformToSavedLocation(data),
    })
  );
}
