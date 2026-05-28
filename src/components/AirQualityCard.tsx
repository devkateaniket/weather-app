import { Wind } from "lucide-react";
import type { AqiInfo } from "@/lib/weatherData";
import { cn } from "@/lib/utils";

function epaColor(epa: number | null): string {
  if (epa == null) return "bg-muted text-muted-foreground";
  if (epa <= 1) return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30";
  if (epa === 2) return "bg-yellow-500/15 text-yellow-800 dark:text-yellow-200 border-yellow-500/30";
  if (epa === 3) return "bg-orange-500/15 text-orange-800 dark:text-orange-200 border-orange-500/30";
  if (epa === 4) return "bg-red-500/15 text-red-800 dark:text-red-200 border-red-500/30";
  return "bg-purple-900/25 text-purple-100 border-purple-500/40";
}

interface AirQualityCardProps {
  aqi: AqiInfo | null | undefined;
}

export function AirQualityCard({ aqi }: AirQualityCardProps) {
  if (!aqi) {
    return (
      <div className="glass-card rounded-2xl p-5 animate-fade-in-up animation-delay-150">
        <div className="flex items-center gap-2 mb-2">
          <Wind className="text-primary" size={22} />
          <h2 className="text-lg font-bold text-foreground">Air quality</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          No air quality data for this location right now. Try a major city or check your API plan.
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl p-5 animate-fade-in-up animation-delay-150 border border-primary/10">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex items-center gap-2">
          <Wind className="text-primary shrink-0" size={22} />
          <div>
            <h2 className="text-lg font-bold text-foreground">Air quality (AQI)</h2>
            <p className="text-xs text-muted-foreground">US EPA index & health guidance</p>
          </div>
        </div>
        <div
          className={cn(
            "rounded-xl border px-4 py-2 text-center sm:text-right shrink-0",
            epaColor(aqi.epaIndex),
          )}
        >
          {aqi.epaIndex != null ? (
            <>
              <p className="text-2xl font-bold tabular-nums">{aqi.epaIndex}</p>
              <p className="text-xs font-semibold uppercase tracking-wide">{aqi.shortLabel}</p>
            </>
          ) : (
            <p className="text-sm font-medium">{aqi.category}</p>
          )}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-sm">
        {aqi.pm25 != null && (
          <div>
            <span className="text-muted-foreground">PM2.5</span>{" "}
            <span className="font-semibold text-foreground">{aqi.pm25} µg/m³</span>
          </div>
        )}
        {aqi.pm10 != null && (
          <div>
            <span className="text-muted-foreground">PM10</span>{" "}
            <span className="font-semibold text-foreground">{aqi.pm10} µg/m³</span>
          </div>
        )}
        <div className="w-full text-muted-foreground text-sm leading-relaxed border-t border-border/60 pt-3 mt-1">
          {aqi.healthMessage}
        </div>
      </div>
    </div>
  );
}
