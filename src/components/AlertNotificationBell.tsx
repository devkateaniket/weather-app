import { useEffect, useMemo, useRef } from "react";
import { Bell, AlertTriangle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useUserProfileQuery } from "@/hooks/useUserProfileQuery";
import { buildLocationQuery, fetchForecast } from "@/lib/weatherApi";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const NOTIFIED_KEY = "aura-weather-notified-alert-keys";

function readNotifiedKeys(): Set<string> {
  try {
    const raw = sessionStorage.getItem(NOTIFIED_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as unknown;
    if (!Array.isArray(arr)) return new Set();
    return new Set(arr.filter((x): x is string => typeof x === "string"));
  } catch {
    return new Set();
  }
}

function rememberNotified(key: string) {
  const s = readNotifiedKeys();
  s.add(key);
  sessionStorage.setItem(NOTIFIED_KEY, JSON.stringify([...s]));
}

function alertKey(a: { headline: string; event: string; effective?: string }) {
  return `${a.event}|${a.headline}|${a.effective ?? ""}`;
}

function severityRank(sev: string): number {
  const u = sev?.toUpperCase?.() ?? "";
  if (u.includes("EXTREME")) return 4;
  if (u.includes("SEVERE")) return 3;
  if (u.includes("MODERATE")) return 2;
  return 1;
}

export function AlertNotificationBell({ className }: { className?: string }) {
  const { user } = useAuth();
  const { data: profile } = useUserProfileQuery();

  const locationQ = useMemo(
    () => buildLocationQuery(profile?.locationCity ?? "", profile?.locationCountry ?? ""),
    [profile?.locationCity, profile?.locationCountry],
  );

  const alertsQuery = useQuery({
    queryKey: ["profile-location-alerts", locationQ],
    queryFn: () => fetchForecast(locationQ, 1),
    enabled: !!user && locationQ.length > 0,
    staleTime: 2 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
    select: (data) => data.alerts?.alert ?? [],
  });

  const alerts = alertsQuery.data ?? [];
  const count = alerts.length;
  const alertBaseline = useRef<{ location: string; keys: Set<string> } | null>(null);

  useEffect(() => {
    if (!locationQ || !alertsQuery.isSuccess) return;
    const keys = alerts.map(alertKey);
    const keySet = new Set(keys);

    if (!alertBaseline.current || alertBaseline.current.location !== locationQ) {
      alertBaseline.current = { location: locationQ, keys: new Set(keySet) };
      return;
    }

    const prev = alertBaseline.current.keys;
    if (
      profile?.alertsEnabled &&
      typeof Notification !== "undefined" &&
      Notification.permission === "granted"
    ) {
      const notified = readNotifiedKeys();
      for (const k of keys) {
        if (prev.has(k)) continue;
        const a = alerts.find((x) => alertKey(x) === k);
        if (!a) continue;
        if (notified.has(k)) continue;
        rememberNotified(k);
        try {
          new Notification(a.event || "Weather alert", {
            body: a.headline || a.desc?.slice(0, 180) || "Check the app for details.",
            tag: k.slice(0, 64),
          });
        } catch {
          /* ignore */
        }
      }
    }

    alertBaseline.current = { location: locationQ, keys: new Set(keySet) };
  }, [locationQ, alerts, alertsQuery.isSuccess, profile?.alertsEnabled]);

  if (!user) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn("relative rounded-xl glass-card text-muted-foreground shrink-0", className)}
        disabled
        title="Sign in to get alerts for your profile location"
      >
        <Bell size={18} />
      </Button>
    );
  }

  if (!locationQ) {
    return (
      <Popover>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={cn("relative rounded-xl glass-card text-muted-foreground shrink-0", className)}
            title="Set your city and country on the Profile page to see alerts"
          >
            <Bell size={18} />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80 text-sm">
          <p className="font-medium text-foreground">No alert location yet</p>
          <p className="text-muted-foreground mt-1">
            Add your city and country under Profile so we can load official weather alerts for that area.
          </p>
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={cn(
            "relative rounded-xl glass-card shrink-0",
            count > 0 ? "text-destructive hover:text-destructive" : "text-muted-foreground",
            className,
          )}
          title={count ? `${count} alert(s) for your profile location` : "No alerts for your profile location"}
        >
          <Bell size={18} />
          {count > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 min-w-5 px-1 flex items-center justify-center p-0 text-[10px]"
            >
              {count > 9 ? "9+" : count}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 sm:w-96 p-0 overflow-hidden">
        <div className="px-3 py-2 border-b border-border bg-muted/40">
          <p className="text-sm font-semibold text-foreground">Alerts for your location</p>
          <p className="text-xs text-muted-foreground truncate" title={locationQ}>
            {locationQ}
          </p>
        </div>
        <div className="max-h-72 overflow-y-auto p-2">
          {alertsQuery.isLoading && (
            <p className="text-sm text-muted-foreground px-2 py-4 text-center">Loading alerts…</p>
          )}
          {alertsQuery.isError && (
            <p className="text-sm text-destructive px-2 py-4 text-center">Could not load alerts.</p>
          )}
          {!alertsQuery.isLoading && !alertsQuery.isError && count === 0 && (
            <p className="text-sm text-muted-foreground px-2 py-4 text-center">No active alerts for this location.</p>
          )}
          {alerts.map((a, i) => (
            <div
              key={`${a.event}-${i}`}
              className="rounded-lg border border-border/80 p-2.5 mb-2 last:mb-0 bg-card/50"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle
                  className={cn(
                    "shrink-0 mt-0.5",
                    severityRank(a.severity) >= 3 ? "text-destructive" : "text-amber-500",
                  )}
                  size={16}
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground">{a.event}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{a.headline}</p>
                  {a.severity ? (
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground mt-1">
                      Severity: {a.severity}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
        {profile?.alertsEnabled && typeof Notification !== "undefined" && Notification.permission !== "granted" && (
          <p className="text-[11px] text-muted-foreground px-3 py-2 border-t border-border bg-muted/20">
            Turn on browser notifications on your Profile page to get alerted when new warnings appear.
          </p>
        )}
      </PopoverContent>
    </Popover>
  );
}
