import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery, useQueries } from "@tanstack/react-query";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isBefore,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ArrowLeft, CalendarDays, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { AppNav } from "@/components/AppNav";
import WeatherIcon from "@/components/WeatherIcon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  fetchForecast,
  fetchHistoryDay,
  mapConditionToIcon,
  type ApiForecastDay,
  type ApiForecastResponse,
} from "@/lib/weatherApi";
import { cn } from "@/lib/utils";
import { readDefaultLocationQuery } from "@/lib/lastLocation";

type CellWeather = {
  high: number;
  low: number;
  icon: ReturnType<typeof mapConditionToIcon>;
  condition: string;
  source: "forecast" | "history";
};

function dayFromForecastDay(d: ApiForecastDay): CellWeather {
  return {
    high: Math.round(d.day.maxtemp_c),
    low: Math.round(d.day.mintemp_c),
    icon: mapConditionToIcon(d.day.condition.code),
    condition: d.day.condition.text,
    source: "forecast",
  };
}

function dayFromApiResponse(data: ApiForecastResponse | null | undefined): CellWeather | null {
  const fd = data?.forecast?.forecastday?.[0];
  if (!fd) return null;
  return dayFromForecastDay(fd);
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function WeatherCalendar() {
  const [searchParams, setSearchParams] = useSearchParams();
  const qParam = searchParams.get("q")?.trim() || readDefaultLocationQuery("Mumbai, India");
  const [draft, setDraft] = useState(qParam);
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(new Date()));

  const forecastQuery = useQuery({
    queryKey: ["calendar-forecast", qParam],
    queryFn: () => fetchForecast(qParam, 14),
    enabled: !!qParam,
    staleTime: 5 * 60 * 1000,
  });

  const localToday = useMemo(() => {
    const lt = forecastQuery.data?.location?.localtime;
    if (!lt) return null;
    const datePart = lt.slice(0, 10);
    try {
      return parseISO(datePart);
    } catch {
      return null;
    }
  }, [forecastQuery.data?.location?.localtime]);

  const forecastByDate = useMemo(() => {
    const map = new Map<string, CellWeather>();
    const days = forecastQuery.data?.forecast?.forecastday;
    if (!days) return map;
    for (const fd of days) {
      map.set(fd.date, dayFromForecastDay(fd));
    }
    return map;
  }, [forecastQuery.data?.forecast?.forecastday]);

  const historyDateStrings = useMemo(() => {
    if (!localToday) return [] as string[];
    const monthStart = startOfMonth(viewMonth);
    const monthEnd = endOfMonth(viewMonth);
    const interval = eachDayOfInterval({ start: monthStart, end: monthEnd });
    const out: string[] = [];
    for (const d of interval) {
      if (!isBefore(d, localToday)) continue;
      if (isSameDay(d, localToday)) continue;
      out.push(format(d, "yyyy-MM-dd"));
    }
    return out;
  }, [viewMonth, localToday]);

  const historyQueries = useQueries({
    queries: historyDateStrings.map((dt) => ({
      queryKey: ["calendar-history", qParam, dt],
      queryFn: () => fetchHistoryDay(qParam, dt),
      enabled: !!qParam && forecastQuery.isSuccess && !!localToday,
      staleTime: 60 * 60 * 1000,
    })),
  });

  useEffect(() => {
    setDraft(qParam);
  }, [qParam]);

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(viewMonth);
    const monthEnd = endOfMonth(viewMonth);
    const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });
    const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
    return eachDayOfInterval({ start: gridStart, end: gridEnd });
  }, [viewMonth]);

  const historyHadFailures = historyQueries.some(
    (q) => q.isFetched && q.data === null,
  );

  function applySearch(e: React.FormEvent) {
    e.preventDefault();
    const next = draft.trim() || "Mumbai, India";
    setSearchParams({ q: next });
  }

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 max-w-5xl mx-auto">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-primary hover:underline mb-4"
      >
        <ArrowLeft size={16} /> Dashboard
      </Link>
      <AppNav />

      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
        <div className="flex items-center gap-2">
          <CalendarDays className="text-primary shrink-0" size={28} />
          <div>
            <h1 className="text-2xl font-bold text-foreground">Weather calendar</h1>
            <p className="text-sm text-muted-foreground">
              Past days (when your API plan includes history) and up to 14 days ahead for trip planning.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={applySearch} className="flex flex-col sm:flex-row gap-2 mb-6">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="City, e.g. Pune, India"
          className="max-w-md"
        />
        <Button type="submit">Show</Button>
      </form>

      {forecastQuery.isLoading && (
        <div className="flex items-center gap-2 text-muted-foreground py-8">
          <Loader2 className="animate-spin" size={20} />
          Loading forecast…
        </div>
      )}

      {forecastQuery.isError && (
        <p className="text-destructive text-sm py-4">Could not load forecast. Check the location name.</p>
      )}

      {forecastQuery.isSuccess && forecastQuery.data && (
        <>
          <div className="flex items-center justify-between gap-4 mb-4">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setViewMonth((m) => subMonths(m, 1))}
              aria-label="Previous month"
            >
              <ChevronLeft size={18} />
            </Button>
            <h2 className="text-lg font-semibold text-foreground">
              {format(viewMonth, "MMMM yyyy")}
            </h2>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setViewMonth((m) => addMonths(m, 1))}
              aria-label="Next month"
            >
              <ChevronRight size={18} />
            </Button>
          </div>

          <p className="text-sm text-muted-foreground mb-3">
            Location:{" "}
            <span className="text-foreground font-medium">
              {forecastQuery.data.location.name}, {forecastQuery.data.location.country}
            </span>
            {localToday && (
              <>
                {" "}
                · Local date: {format(localToday, "MMM d, yyyy")}
              </>
            )}
          </p>

          {historyHadFailures && (
            <p className="text-xs text-amber-600 dark:text-amber-400 mb-3 rounded-lg bg-amber-500/10 px-3 py-2 border border-amber-500/20">
              Some past days have no data. Historical weather often needs a WeatherAPI plan that includes the History
              API. Future days use the 14-day forecast.
            </p>
          )}

          <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted-foreground mb-1">
            {WEEKDAYS.map((d) => (
              <div key={d} className="py-2">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day) => {
              const key = format(day, "yyyy-MM-dd");
              const inMonth = isSameMonth(day, viewMonth);
              const fromForecast = forecastByDate.get(key);
              const isToday = localToday && isSameDay(day, localToday);
              const isPastInMonth =
                !!inMonth &&
                !!localToday &&
                isBefore(day, localToday) &&
                !isSameDay(day, localToday);
              const histIdx = historyDateStrings.indexOf(key);
              const histQ = histIdx >= 0 ? historyQueries[histIdx] : undefined;
              const histCell = histQ?.data ? dayFromApiResponse(histQ.data) : null;
              const histPending = !!histQ?.isLoading;

              const cell: CellWeather | null = fromForecast ?? (isPastInMonth ? histCell : null);

              return (
                <div
                  key={key}
                  className={cn(
                    "min-h-[88px] rounded-xl border p-1.5 flex flex-col items-center justify-start transition-colors",
                    inMonth ? "bg-card border-border" : "bg-muted/30 border-transparent opacity-50",
                    isToday && "ring-2 ring-primary/50 border-primary/30",
                  )}
                >
                  <span
                    className={cn(
                      "text-xs font-medium mb-1",
                      inMonth ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {format(day, "d")}
                  </span>
                  {!inMonth ? null : cell ? (
                    <>
                      <WeatherIcon icon={cell.icon} size={22} />
                      <span className="text-[10px] leading-tight text-center text-muted-foreground line-clamp-2 mt-0.5">
                        {cell.high}° / {cell.low}°
                      </span>
                    </>
                  ) : isPastInMonth && histIdx >= 0 && histPending ? (
                    <Loader2 className="animate-spin w-4 h-4 text-muted-foreground mt-1" />
                  ) : (
                    <span className="text-[10px] text-muted-foreground mt-1">—</span>
                  )}
                </div>
              );
            })}
          </div>

          <p className="text-xs text-muted-foreground mt-4">
            Legend: High / Low °C · Past data from history API when available · Today is highlighted.
          </p>
        </>
      )}
    </div>
  );
}
