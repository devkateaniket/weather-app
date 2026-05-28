import { useState } from "react";
import { Link } from "react-router-dom";
import { useQueries } from "@tanstack/react-query";
import { ArrowLeft, GitCompare, Loader2 } from "lucide-react";
import { AppNav } from "@/components/AppNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  fetchForecast,
  transformCurrentWeather,
  transformForecast,
} from "@/lib/weatherApi";
import type { WeatherData } from "@/lib/weatherData";
import WeatherIcon from "@/components/WeatherIcon";
import { readDefaultLocationQuery } from "@/lib/lastLocation";

type RowProps = {
  label: string;
  a: string | number | null | undefined;
  b: string | number | null | undefined;
};

function CompareRow({ label, a, b }: RowProps) {
  const fmt = (v: string | number | null | undefined) =>
    v === null || v === undefined || v === "" ? "—" : String(v);
  return (
    <tr className="border-b border-border/60">
      <th scope="row" className="text-left py-3 pr-4 text-sm font-medium text-muted-foreground">
        {label}
      </th>
      <td className="py-3 text-sm text-foreground tabular-nums">{fmt(a)}</td>
      <td className="py-3 text-sm text-foreground tabular-nums">{fmt(b)}</td>
    </tr>
  );
}

export default function CityCompare() {
  const [cityA, setCityA] = useState(() => readDefaultLocationQuery("Mumbai, India"));
  const [cityB, setCityB] = useState("Pune, India");
  const [submittedA, setSubmittedA] = useState(() => readDefaultLocationQuery("Mumbai, India"));
  const [submittedB, setSubmittedB] = useState("Pune, India");

  const results = useQueries({
    queries: [
      {
        queryKey: ["compare-city", submittedA],
        queryFn: () => fetchForecast(submittedA, 1),
        enabled: !!submittedA.trim(),
        staleTime: 5 * 60 * 1000,
      },
      {
        queryKey: ["compare-city", submittedB],
        queryFn: () => fetchForecast(submittedB, 1),
        enabled: !!submittedB.trim(),
        staleTime: 5 * 60 * 1000,
      },
    ],
  });

  const [qa, qb] = results;
  const loading = qa.isLoading || qb.isLoading;
  const err = qa.isError || qb.isError;

  const currentA: WeatherData | null = qa.data ? transformCurrentWeather(qa.data) : null;
  const currentB: WeatherData | null = qb.data ? transformCurrentWeather(qb.data) : null;

  const todayA = qa.data ? transformForecast(qa.data)[0] : null;
  const todayB = qb.data ? transformForecast(qb.data)[0] : null;

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittedA(cityA.trim() || "Mumbai, India");
    setSubmittedB(cityB.trim() || "Pune, India");
  }

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 max-w-3xl mx-auto">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-primary hover:underline mb-4"
      >
        <ArrowLeft size={16} /> Dashboard
      </Link>
      <AppNav />

      <div className="flex items-center gap-3 mb-6">
        <GitCompare className="text-primary shrink-0" size={28} />
        <div>
          <h1 className="text-2xl font-bold text-foreground">Compare cities</h1>
          <p className="text-sm text-muted-foreground">
            Side-by-side conditions for travelers (today&apos;s snapshot and daily range).
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        <div>
          <label htmlFor="city-a" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            City A
          </label>
          <Input
            id="city-a"
            value={cityA}
            onChange={(e) => setCityA(e.target.value)}
            placeholder="Mumbai, India"
            className="mt-1"
          />
        </div>
        <div>
          <label htmlFor="city-b" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            City B
          </label>
          <Input
            id="city-b"
            value={cityB}
            onChange={(e) => setCityB(e.target.value)}
            placeholder="Pune, India"
            className="mt-1"
          />
        </div>
        <div className="sm:col-span-2">
          <Button type="submit">Compare</Button>
        </div>
      </form>

      {loading && (
        <div className="flex items-center gap-2 text-muted-foreground py-8">
          <Loader2 className="animate-spin" size={20} />
          Loading both cities…
        </div>
      )}

      {err && (
        <p className="text-destructive text-sm py-4">
          One or both locations failed to load. Check spelling and include country if needed.
        </p>
      )}

      {!loading && !err && currentA && currentB && (
        <div className="glass-card rounded-2xl overflow-hidden border border-border/60">
          <div className="grid grid-cols-3 gap-2 p-4 border-b border-border/60 bg-muted/20">
            <div />
            <div className="text-center">
              <div className="flex justify-center mb-1">
                <WeatherIcon icon={currentA.conditionIcon} size={36} />
              </div>
              <p className="font-semibold text-foreground">{currentA.city}</p>
              <p className="text-xs text-muted-foreground">{currentA.country}</p>
            </div>
            <div className="text-center">
              <div className="flex justify-center mb-1">
                <WeatherIcon icon={currentB.conditionIcon} size={36} />
              </div>
              <p className="font-semibold text-foreground">{currentB.city}</p>
              <p className="text-xs text-muted-foreground">{currentB.country}</p>
            </div>
          </div>

          <div className="overflow-x-auto p-4">
            <table className="w-full min-w-[280px]">
              <tbody>
                <CompareRow label="Condition" a={currentA.condition} b={currentB.condition} />
                <CompareRow label="Now (°C)" a={currentA.temperature} b={currentB.temperature} />
                <CompareRow label="Feels like (°C)" a={currentA.feelsLike} b={currentB.feelsLike} />
                {todayA && todayB && (
                  <CompareRow
                    label="Today high / low (°C)"
                    a={`${todayA.high} / ${todayA.low}`}
                    b={`${todayB.high} / ${todayB.low}`}
                  />
                )}
                <CompareRow
                  label="Humidity %"
                  a={currentA.humidity}
                  b={currentB.humidity}
                />
                <CompareRow
                  label="Wind (km/h)"
                  a={`${currentA.windSpeed} ${currentA.windDirection}`}
                  b={`${currentB.windSpeed} ${currentB.windDirection}`}
                />
                <CompareRow
                  label="Pressure (mb)"
                  a={currentA.pressure}
                  b={currentB.pressure}
                />
                <CompareRow
                  label="UV index"
                  a={currentA.uvIndex}
                  b={currentB.uvIndex}
                />
                <CompareRow
                  label="AQI (US EPA)"
                  a={currentA.aqi?.epaIndex ?? "—"}
                  b={currentB.aqi?.epaIndex ?? "—"}
                />
                <CompareRow
                  label="Air quality"
                  a={currentA.aqi?.category ?? "—"}
                  b={currentB.aqi?.category ?? "—"}
                />
                <tr className="border-b border-border/60">
                  <th
                    scope="row"
                    className="text-left py-3 pr-4 text-sm font-medium text-muted-foreground align-top"
                  >
                    Health note
                  </th>
                  <td className="py-3 text-sm text-foreground max-w-[12rem]">
                    {currentA.aqi?.healthMessage ?? "No AQI data."}
                  </td>
                  <td className="py-3 text-sm text-foreground max-w-[12rem]">
                    {currentB.aqi?.healthMessage ?? "No AQI data."}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
