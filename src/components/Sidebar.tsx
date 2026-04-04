import { Search, CloudSun } from "lucide-react";
import { SavedLocation } from "@/lib/weatherData";
import WeatherIcon from "./WeatherIcon";

interface SidebarProps {
  locations: SavedLocation[];
  onSelectLocation: (city: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  unit: "C" | "F";
  searchResults?: { name: string; country: string }[];
}

const Sidebar = ({ locations, onSelectLocation, searchQuery, onSearchChange, unit, searchResults = [] }: SidebarProps) => {
  const convertTemp = (temp: number) => unit === "F" ? Math.round(temp * 9 / 5 + 32) : temp;

  return (
    <aside className="w-full lg:w-64 xl:w-72 shrink-0 glass-card rounded-2xl p-5 flex flex-col gap-5 h-fit">
      <div className="flex items-center gap-2">
        <CloudSun className="text-primary" size={28} />
        <h1 className="text-lg font-bold text-foreground">
          Weather<span className="text-primary">Scope</span>{" "}
          <span className="text-primary font-semibold">Pro</span>
        </h1>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
        <input
          type="text"
          placeholder="Search cities..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-secondary text-foreground placeholder:text-muted-foreground text-sm border-none outline-none focus:ring-2 focus:ring-primary/30 transition-all"
        />
      </div>

      {searchResults.length > 0 && (
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Search Results</p>
          {searchResults.map((r) => (
            <button
              key={r.name + r.country}
              onClick={() => onSelectLocation(r.name)}
              className="flex items-center justify-between p-2.5 rounded-xl hover:bg-secondary transition-all text-left"
            >
              <div>
                <p className="text-sm font-medium text-foreground">{r.name}</p>
                <p className="text-xs text-muted-foreground">{r.country}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Saved Locations
        </p>
        <div className="flex flex-col gap-1.5">
          {locations.map((loc) => (
            <button
              key={loc.city}
              onClick={() => onSelectLocation(loc.city)}
              className={`flex items-center justify-between p-3 rounded-xl transition-all duration-200 text-left ${
                loc.active
                  ? "bg-primary/10 border-l-[3px] border-primary glow-sm"
                  : "hover:bg-secondary border-l-[3px] border-transparent"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <WeatherIcon icon={loc.icon} size={18} />
                <div>
                  <p className={`text-sm font-medium ${loc.active ? "text-primary" : "text-foreground"}`}>
                    {loc.city}
                  </p>
                  <p className="text-xs text-muted-foreground">{loc.country}</p>
                </div>
              </div>
              <span className="text-sm font-semibold text-foreground">{convertTemp(loc.temp)}°</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-auto glass-card rounded-xl p-4 border border-primary/20">
        <p className="text-primary font-semibold text-sm">Upgrade to Pro</p>
        <p className="text-xs text-muted-foreground mt-1">
          Get detailed hurricane tracking and 30-day history.
        </p>
        <button className="mt-3 w-full py-2 rounded-lg weather-gradient text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
          Upgrade Now
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
