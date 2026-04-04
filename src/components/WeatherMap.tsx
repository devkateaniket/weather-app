import { Sun } from "lucide-react";

const WeatherMap = () => (
  <div className="animate-fade-in-up animation-delay-300">
    <h2 className="text-lg font-bold text-foreground mb-3">Weather Map</h2>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
      <div className="lg:col-span-2 glass-card rounded-2xl overflow-hidden relative h-64 lg:h-auto">
        <div className="absolute inset-0 weather-gradient opacity-30" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 rounded-full weather-gradient flex items-center justify-center mx-auto mb-3 opacity-80">
              <span className="text-primary-foreground text-2xl">🗺️</span>
            </div>
            <p className="text-muted-foreground text-sm">Interactive weather map</p>
            <p className="text-xs text-muted-foreground mt-1">Connect a map API to enable</p>
          </div>
        </div>
        <div className="absolute top-3 left-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-destructive/90 text-destructive-foreground text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-destructive-foreground animate-pulse" />
            Live Precipitation
          </span>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-5 weather-gradient text-primary-foreground flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <Sun size={28} />
          <span className="text-xs font-medium bg-primary-foreground/20 px-2.5 py-1 rounded-full">
            UV Index {4}
          </span>
        </div>
        <div className="mt-4">
          <h3 className="text-xl font-bold">Moderate Risk</h3>
          <p className="text-sm opacity-90 mt-1">
            Safe to be outdoors with light sunscreen. Peak sun between 11:00 - 15:00.
          </p>
        </div>
        <div className="mt-4">
          <div className="w-full h-2 rounded-full bg-primary-foreground/20">
            <div className="h-2 rounded-full bg-primary-foreground/80" style={{ width: "40%" }} />
          </div>
          <div className="flex justify-between text-xs mt-1 opacity-75">
            <span>LOW</span>
            <span>HIGH</span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default WeatherMap;
