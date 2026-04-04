import { HourlyForecast as HourlyType } from "@/lib/weatherData";
import WeatherIcon from "./WeatherIcon";

interface HourlyForecastProps {
  hourly: HourlyType[];
  unit: "C" | "F";
}

const HourlyForecast = ({ hourly, unit }: HourlyForecastProps) => {
  const convert = (t: number) => unit === "F" ? Math.round(t * 9 / 5 + 32) : t;

  return (
    <div className="animate-fade-in-up animation-delay-200">
      <h2 className="text-lg font-bold text-foreground mb-3">Hourly Forecast</h2>
      <div className="flex gap-2 overflow-x-auto pb-2">
        {hourly.map((h, i) => (
          <div
            key={h.time}
            className={`glass-card rounded-xl p-3 flex flex-col items-center gap-2 min-w-[72px] shrink-0 transition-all duration-300 ${
              i === 0 ? "border border-primary/30 glow-sm" : "hover:glow-sm"
            }`}
          >
            <p className={`text-xs font-medium ${i === 0 ? "text-primary" : "text-muted-foreground"}`}>
              {h.time}
            </p>
            <WeatherIcon icon={h.icon} size={22} />
            <p className="text-sm font-bold text-foreground">{convert(h.temp)}°</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HourlyForecast;
