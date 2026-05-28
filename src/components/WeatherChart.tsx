import { useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Line,
} from "recharts";
import type { ForecastDay } from "@/lib/weatherData";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export type TrendMetric = "temperature" | "rainfall" | "wind" | "humidity";

interface WeatherChartProps {
  forecast?: ForecastDay[];
  title?: string;
}

const METRICS: { id: TrendMetric; label: string }[] = [
  { id: "temperature", label: "Temperature" },
  { id: "rainfall", label: "Rainfall" },
  { id: "wind", label: "Wind" },
  { id: "humidity", label: "Humidity" },
];

const THEME = {
  temperature: {
    primary: "hsl(217, 91%, 60%)",
    secondary: "hsl(40, 96%, 56%)",
    gradId: "trendTempGrad",
    primaryName: "High °C",
    secondaryName: "Low °C",
  },
  rainfall: {
    primary: "hsl(195, 85%, 45%)",
    secondary: "hsl(195, 85%, 45%)",
    gradId: "trendRainGrad",
    primaryName: "Precipitation (mm)",
    secondaryName: "",
  },
  wind: {
    primary: "hsl(262, 83%, 58%)",
    secondary: "hsl(262, 83%, 58%)",
    gradId: "trendWindGrad",
    primaryName: "Max wind (km/h)",
    secondaryName: "",
  },
  humidity: {
    primary: "hsl(160, 60%, 45%)",
    secondary: "hsl(160, 60%, 45%)",
    gradId: "trendHumGrad",
    primaryName: "Avg humidity (%)",
    secondaryName: "",
  },
} as const;

const WeatherChart = ({ forecast, title = "Weekly Trends" }: WeatherChartProps) => {
  const [metric, setMetric] = useState<TrendMetric>("temperature");

  const chartData = useMemo(() => {
    if (!forecast?.length) return [];
    return forecast.map((d) => ({
      name: d.day,
      high: d.high,
      low: d.low,
      precip: d.totalPrecipMm ?? 0,
      wind: d.maxWindKph ?? 0,
      humidity: d.avgHumidity ?? 0,
    }));
  }, [forecast]);

  const t = THEME[metric];
  const gridStroke = "hsl(220, 13%, 91%)";
  const axisStroke = "hsl(220, 10%, 55%)";

  return (
    <div className="animate-fade-in-up animation-delay-400">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-3">
        <h2 className="text-lg font-bold text-foreground">{title}</h2>
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Chart metric</p>
          <ToggleGroup
            type="single"
            value={metric}
            onValueChange={(v) => {
              if (v) setMetric(v as TrendMetric);
            }}
            variant="outline"
            size="sm"
            className="justify-start flex-wrap"
          >
            {METRICS.map((m) => (
              <ToggleGroupItem key={m.id} value={m.id} className="text-xs sm:text-sm">
                {m.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>
      <div className="glass-card rounded-2xl p-5">
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id={t.gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={t.primary} stopOpacity={0.35} />
                <stop offset="95%" stopColor={t.primary} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke={axisStroke} />
            <YAxis tick={{ fontSize: 12 }} stroke={axisStroke} width={36} />
            <Tooltip
              contentStyle={{
                background: "hsl(0, 0%, 100%)",
                border: "1px solid hsl(220, 13%, 91%)",
                borderRadius: "12px",
                fontSize: "12px",
              }}
              formatter={(value: number, dataKey: string) => {
                if (metric === "temperature") {
                  if (dataKey === "high") return [`${value} °C`, "High"];
                  if (dataKey === "low") return [`${value} °C`, "Low"];
                }
                if (metric === "rainfall" && dataKey === "precip") return [`${value} mm`, "Precipitation"];
                if (metric === "wind" && dataKey === "wind") return [`${value} km/h`, "Max wind"];
                if (metric === "humidity" && dataKey === "humidity") return [`${value}%`, "Humidity"];
                return [value, dataKey];
              }}
              labelFormatter={(label) => label}
            />
            {metric === "temperature" ? (
              <>
                <Area
                  type="monotone"
                  dataKey="high"
                  stroke={t.primary}
                  fill={`url(#${t.gradId})`}
                  strokeWidth={2}
                  name={t.primaryName}
                />
                <Line
                  type="monotone"
                  dataKey="low"
                  stroke={t.secondary}
                  strokeWidth={2}
                  dot={false}
                  name={t.secondaryName}
                />
              </>
            ) : (
              <Area
                type="monotone"
                dataKey={metric === "rainfall" ? "precip" : metric === "wind" ? "wind" : "humidity"}
                stroke={t.primary}
                fill={`url(#${t.gradId})`}
                strokeWidth={2}
                name={t.primaryName}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
        <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-muted-foreground">
          {metric === "temperature" ? (
            <>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 rounded-full bg-[hsl(217,91%,60%)]" />
                High (°C)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 rounded-full bg-[hsl(40,96%,56%)]" />
                Low (°C)
              </span>
            </>
          ) : metric === "rainfall" ? (
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-[hsl(195,85%,45%)]/80" />
              Total precipitation per day (mm)
            </span>
          ) : metric === "wind" ? (
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-[hsl(262,83%,58%)]/80" />
              Max wind speed (km/h)
            </span>
          ) : (
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-[hsl(160,60%,45%)]/80" />
              Average humidity (%)
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default WeatherChart;
