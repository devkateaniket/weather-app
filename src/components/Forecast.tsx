import { ForecastDay } from "@/lib/weatherData";
import WeatherIcon from "./WeatherIcon";

interface ForecastProps {
  forecast: ForecastDay[];
  unit: "C" | "F";
  title?: string;
}

const Forecast = ({ forecast, unit, title = "Forecast" }: ForecastProps) => {
  const convert = (t: number) => unit === "F" ? Math.round(t * 9 / 5 + 32) : t;

  return (
    <div className="animate-fade-in-up animation-delay-200">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-bold text-foreground">{title}</h2>
        <button className="text-sm text-primary font-medium hover:underline">
          Detailed Outlook &gt;
        </button>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2">
        {forecast.map((day, i) => (
          <div
            key={day.day}
            className={`glass-card rounded-xl p-3 flex flex-col items-center gap-2 hover:glow-sm transition-all duration-300 cursor-default ${
              i === 0 ? "border-primary/30 border" : ""
            }`}
          >
            <p className={`text-xs font-bold uppercase ${i === 0 ? "text-primary" : "text-muted-foreground"}`}>
              {day.day}
            </p>
            <WeatherIcon icon={day.icon} size={28} />
            <div className="text-center">
              <p className="text-lg font-bold text-foreground">{convert(day.high)}°</p>
              <p className="text-xs text-muted-foreground">{convert(day.low)}°</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Forecast;
