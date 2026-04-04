import { AlertTriangle, X } from "lucide-react";
import { useState } from "react";

interface Alert {
  headline: string;
  severity: string;
  event: string;
  desc: string;
}

interface WeatherAlertsProps {
  alerts: Alert[];
}

const WeatherAlerts = ({ alerts }: WeatherAlertsProps) => {
  const [dismissed, setDismissed] = useState<Set<number>>(new Set());

  const visible = alerts.filter((_, i) => !dismissed.has(i));
  if (visible.length === 0) return null;

  return (
    <div className="flex flex-col gap-2 animate-fade-in-up">
      {alerts.map((alert, i) =>
        dismissed.has(i) ? null : (
          <div
            key={i}
            className="glass-card rounded-xl p-4 border-l-4 border-destructive flex items-start gap-3"
          >
            <AlertTriangle size={18} className="text-destructive shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground">{alert.event}</p>
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{alert.headline}</p>
            </div>
            <button
              onClick={() => setDismissed((s) => new Set(s).add(i))}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        )
      )}
    </div>
  );
};

export default WeatherAlerts;
