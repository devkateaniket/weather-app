import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Line } from "recharts";
import type { ForecastDay } from "@/lib/weatherData";

interface WeatherChartProps {
  forecast?: ForecastDay[];
}

const WeatherChart = ({ forecast }: WeatherChartProps) => {
  const chartData = forecast
    ? forecast.map((d) => ({ name: d.day, temp: d.high, low: d.low }))
    : [];

  return (
    <div className="animate-fade-in-up animation-delay-400">
      <h2 className="text-lg font-bold text-foreground mb-3">Weekly Trends</h2>
      <div className="glass-card rounded-2xl p-5">
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(217, 91%, 60%)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(217, 91%, 60%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 91%)" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="hsl(220, 10%, 55%)" />
            <YAxis tick={{ fontSize: 12 }} stroke="hsl(220, 10%, 55%)" />
            <Tooltip
              contentStyle={{
                background: "hsl(0, 0%, 100%)",
                border: "1px solid hsl(220, 13%, 91%)",
                borderRadius: "12px",
                fontSize: "12px",
              }}
            />
            <Area type="monotone" dataKey="temp" stroke="hsl(217, 91%, 60%)" fill="url(#tempGrad)" strokeWidth={2} name="High °C" />
            <Line type="monotone" dataKey="low" stroke="hsl(40, 96%, 56%)" strokeWidth={2} dot={false} name="Low °C" />
          </AreaChart>
        </ResponsiveContainer>
        <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 rounded-full bg-primary" />
            High Temp (°C)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 rounded-full bg-weather-sun" />
            Low Temp (°C)
          </span>
        </div>
      </div>
    </div>
  );
};

export default WeatherChart;
