import { useRef, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { HourlyForecast as HourlyType } from "@/lib/weatherData";
import WeatherIcon from "./WeatherIcon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface HourlyForecastProps {
  hourly: HourlyType[];
  unit: "C" | "F";
  subtitle?: string;
}

const SCROLL_STEP = 280;

const HourlyForecast = ({ hourly, unit, subtitle }: HourlyForecastProps) => {
  const convert = (t: number) => (unit === "F" ? Math.round((t * 9) / 5 + 32) : t);
  const stripRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateArrows = useCallback(() => {
    const el = stripRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const max = scrollWidth - clientWidth;
    setCanPrev(scrollLeft > 2);
    setCanNext(max > 2 && scrollLeft < max - 2);
  }, []);

  useEffect(() => {
    updateArrows();
  }, [hourly, updateArrows]);

  useEffect(() => {
    const el = stripRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => updateArrows());
    ro.observe(el);
    el.addEventListener("scroll", updateArrows, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", updateArrows);
    };
  }, [updateArrows]);

  const scrollStrip = (dir: "prev" | "next") => {
    stripRef.current?.scrollBy({
      left: dir === "next" ? SCROLL_STEP : -SCROLL_STEP,
      behavior: "smooth",
    });
  };

  const showNav = hourly.length > 0;

  return (
    <div className="animate-fade-in-up animation-delay-200">
      <div className="mb-3">
        <h2 className="text-lg font-bold text-foreground">Hourly forecast</h2>
        {subtitle ? <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p> : null}
      </div>

      <div className="relative">
        {showNav && canPrev ? (
          <div
            className="pointer-events-none absolute inset-y-0 left-0 z-[2] w-10 sm:w-14 bg-gradient-to-r from-background via-background/80 to-transparent"
            aria-hidden
          />
        ) : null}
        {showNav && canNext ? (
          <div
            className="pointer-events-none absolute inset-y-0 right-0 z-[2] w-10 sm:w-14 bg-gradient-to-l from-background via-background/80 to-transparent"
            aria-hidden
          />
        ) : null}

        {showNav ? (
          <>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className={cn(
                "absolute left-0 top-1/2 z-[3] -translate-y-1/2 h-9 w-9 rounded-full shadow-md border border-border/60 bg-background/95 backdrop-blur-sm",
                "transition-opacity duration-200",
                canPrev ? "opacity-100" : "pointer-events-none opacity-0",
              )}
              onClick={() => scrollStrip("prev")}
              aria-label="Earlier hours"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className={cn(
                "absolute right-0 top-1/2 z-[3] -translate-y-1/2 h-9 w-9 rounded-full shadow-md border border-border/80 bg-background/95 backdrop-blur-sm",
                "transition-opacity duration-200",
                canNext ? "opacity-100" : "pointer-events-none opacity-0",
              )}
              onClick={() => scrollStrip("next")}
              aria-label="Later hours"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </>
        ) : null}

        <div
          ref={stripRef}
          className={cn(
            "flex gap-2 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory",
            "pb-1 pl-1 pr-1 -mx-1",
            showNav ? "px-10 sm:px-12" : "",
          )}
        >
          {hourly.map((h, i) => (
            <div
              key={`${h.time}-${i}`}
              className={cn(
                "glass-card rounded-xl p-3 flex flex-col items-center gap-2 min-w-[72px] shrink-0 snap-start transition-all duration-300",
                i === 0 ? "border border-primary/30 glow-sm" : "hover:glow-sm",
              )}
            >
              <p className={`text-xs font-medium ${i === 0 ? "text-primary" : "text-muted-foreground"}`}>
                {h.time}
              </p>
              <WeatherIcon icon={h.icon} size={22} />
              <p className="text-sm font-bold text-foreground">{convert(h.temp)}°</p>
            </div>
          ))}
        </div>

        {showNav && (canPrev || canNext) ? (
          <p className="text-[11px] text-center text-muted-foreground mt-2 sm:hidden">
            Swipe horizontally for more hours
          </p>
        ) : null}
      </div>
    </div>
  );
};

export default HourlyForecast;
