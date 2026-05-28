import { Search, CloudSun } from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { SavedLocation } from "@/lib/weatherData";
import WeatherIcon from "./WeatherIcon";
import { UserAuthMenu } from "@/components/UserAuthMenu";
import { AlertNotificationBell } from "@/components/AlertNotificationBell";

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
      <div className="flex items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <CloudSun className="text-primary shrink-0" size={28} />
          <h1 className="text-lg font-bold text-foreground truncate">
            Weather<span className="text-primary">Scope</span>{" "}
            <span className="text-primary font-semibold">Pro</span>
          </h1>
        </div>
        <AlertNotificationBell />
      </div>

      <UserAuthMenu layout="bar" />

      <nav className="flex flex-col gap-1" aria-label="Features">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            cn(
              "text-sm font-medium rounded-xl px-3 py-2 transition-colors",
              isActive
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary",
            )
          }
        >
          Dashboard
        </NavLink>
        <NavLink
          to="/calendar"
          className={({ isActive }) =>
            cn(
              "text-sm font-medium rounded-xl px-3 py-2 transition-colors",
              isActive
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary",
            )
          }
        >
          Weather calendar
        </NavLink>
        <NavLink
          to="/compare"
          className={({ isActive }) =>
            cn(
              "text-sm font-medium rounded-xl px-3 py-2 transition-colors",
              isActive
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary",
            )
          }
        >
          Compare cities
        </NavLink>
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            cn(
              "text-sm font-medium rounded-xl px-3 py-2 transition-colors",
              isActive
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary",
            )
          }
        >
          Profile
        </NavLink>
      </nav>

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
              onClick={() => onSelectLocation(`${r.name}, ${r.country}`)}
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
    </aside>
  );
};

export default Sidebar;
