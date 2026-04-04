import { WeatherData } from "@/lib/weatherData";
import WeatherIcon from "./WeatherIcon";
import { Wind, Droplets, Eye } from "lucide-react";

interface CurrentWeatherProps {
  data: WeatherData;
  unit: "C" | "F";
}

const CurrentWeather = ({ data, unit }: CurrentWeatherProps) => {
  const temp = unit === "F" ? Math.round(data.temperature * 9 / 5 + 32) : data.temperature;

  return (
    <div className="glass-card rounded-2xl p-6 relative overflow-hidden animate-fade-in-up">
      <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wide mb-4">
        Current Weather
      </span>

      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-7xl font-bold text-foreground">{temp}°</span>
            <span className="text-2xl text-muted-foreground">{unit}</span>
          </div>
          <p className="text-lg text-muted-foreground mt-1">{data.condition}</p>

          <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Wind size={14} />
              {data.windSpeed} km/h
            </span>
            <span className="flex items-center gap-1.5">
              <Droplets size={14} />
              {data.humidity}%
            </span>
            <span className="flex items-center gap-1.5">
              <Eye size={14} />
              {data.visibility} km
            </span>
          </div>
        </div>

        <div className="animate-float">
          <WeatherIcon icon={data.conditionIcon} size={100} />
        </div>
      </div>
    </div>
  );
};

export default CurrentWeather;
