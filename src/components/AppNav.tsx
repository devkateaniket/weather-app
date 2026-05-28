import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "text-sm font-medium rounded-lg px-3 py-2 transition-colors",
    isActive
      ? "bg-primary/15 text-primary"
      : "text-muted-foreground hover:text-foreground hover:bg-secondary",
  );

export function AppNav() {
  return (
    <nav className="flex flex-wrap gap-1 mb-6" aria-label="Main">
      <NavLink to="/" end className={linkClass}>
        Dashboard
      </NavLink>
      <NavLink to="/calendar" className={linkClass}>
        Calendar
      </NavLink>
      <NavLink to="/compare" className={linkClass}>
        Compare cities
      </NavLink>
      <NavLink to="/profile" className={linkClass}>
        Profile
      </NavLink>
    </nav>
  );
}
