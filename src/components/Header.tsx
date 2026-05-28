import { Moon, Sun, RefreshCw, MapPin } from "lucide-react";
import { UserAuthMenu } from "@/components/UserAuthMenu";
import { AlertNotificationBell } from "@/components/AlertNotificationBell";

interface HeaderProps {
  city: string;
  country: string;
  date: string;
  unit: "C" | "F";
  onToggleUnit: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onRefresh?: () => void;
  onUseMyLocation?: () => void;
  isGpsLocation?: boolean;
}

const Header = ({ city, country, date, unit, onToggleUnit, isDark, onToggleTheme, onRefresh, onUseMyLocation, isGpsLocation }: HeaderProps) => (
  <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
    <div>
      <h2 className="text-2xl font-bold text-foreground">
        {city}, {country.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()}
      </h2>
      <p className="text-sm text-muted-foreground">{date}</p>
    </div>
    <div className="flex items-center gap-2">
      <button
        onClick={onUseMyLocation}
        className={`glass-card rounded-xl p-2.5 transition-all relative group ${
          isGpsLocation
            ? "text-primary glow-sm"
            : "text-muted-foreground hover:text-primary"
        }`}
        title="Use my location"
      >
        <MapPin size={18} />
        {isGpsLocation && (
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        )}
      </button>
      <div className="glass-card rounded-xl flex overflow-hidden">
        <button
          onClick={() => unit !== "C" && onToggleUnit()}
          className={`px-3 py-2 text-sm font-medium transition-colors ${
            unit === "C" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          °C
        </button>
        <button
          onClick={() => unit !== "F" && onToggleUnit()}
          className={`px-3 py-2 text-sm font-medium transition-colors ${
            unit === "F" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          °F
        </button>
      </div>
      <button onClick={onRefresh} className="glass-card rounded-xl p-2.5 text-primary hover:glow-sm transition-all" title="Refresh">
        <RefreshCw size={18} />
      </button>
      <button
        onClick={onToggleTheme}
        className="glass-card rounded-xl p-2.5 text-muted-foreground hover:text-foreground transition-all"
        title="Toggle theme"
      >
        {isDark ? <Sun size={18} /> : <Moon size={18} />}
      </button>
      <AlertNotificationBell />
      <UserAuthMenu layout="compact" />
    </div>
  </header>
);

export default Header;

