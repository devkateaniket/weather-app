import { Moon, Sun, RefreshCw, User } from "lucide-react";

interface HeaderProps {
  city: string;
  country: string;
  date: string;
  unit: "C" | "F";
  onToggleUnit: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onRefresh?: () => void;
}

const Header = ({ city, country, date, unit, onToggleUnit, isDark, onToggleTheme, onRefresh }: HeaderProps) => (
  <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
    <div>
      <h2 className="text-2xl font-bold text-foreground">
        {city}, {country.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()}
      </h2>
      <p className="text-sm text-muted-foreground">{date}</p>
    </div>
    <div className="flex items-center gap-2">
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
      <div className="w-9 h-9 rounded-xl weather-gradient flex items-center justify-center">
        <User size={18} className="text-primary-foreground" />
      </div>
    </div>
  </header>
);

export default Header;
