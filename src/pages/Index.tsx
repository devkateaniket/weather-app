import { useState, useEffect, useCallback } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import CurrentWeather from "@/components/CurrentWeather";
import Highlights from "@/components/Highlights";
import Forecast from "@/components/Forecast";
import HourlyForecast from "@/components/HourlyForecast";
import WeatherMap from "@/components/WeatherMap";
import WeatherChart from "@/components/WeatherChart";
import WeatherAlerts from "@/components/WeatherAlerts";
import { useWeatherData } from "@/hooks/useWeather";
import { searchCities } from "@/lib/weatherApi";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

const DEFAULT_CITIES = ["London", "New York", "Dubai", "Tokyo"];

const Index = () => {
  const [unit, setUnit] = useState<"C" | "F">("C");
  const [isDark, setIsDark] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCity, setActiveCity] = useState("London");
  const [savedCities] = useState(DEFAULT_CITIES);
  const [searchResults, setSearchResults] = useState<{ name: string; country: string }[]>([]);

  const { data, isLoading, isError, refetch } = useWeatherData(activeCity);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  // Debounced search
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const results = await searchCities(searchQuery);
        setSearchResults(results.map((r) => ({ name: r.name, country: r.country })));
      } catch {
        setSearchResults([]);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (isError) toast.error("Failed to fetch weather data. Please try again.");
  }, [isError]);

  const handleSelectCity = useCallback((city: string) => {
    setActiveCity(city);
    setSearchQuery("");
    setSearchResults([]);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-3 sm:p-5 lg:p-6">
        <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row gap-5">
          <aside className="w-full lg:w-64 xl:w-72 shrink-0">
            <Skeleton className="h-[500px] rounded-2xl" />
          </aside>
          <main className="flex-1 min-w-0 flex flex-col gap-5">
            <Skeleton className="h-16 rounded-2xl" />
            <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
              <Skeleton className="xl:col-span-2 h-48 rounded-2xl" />
              <Skeleton className="xl:col-span-3 h-48 rounded-2xl" />
            </div>
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-40 rounded-2xl" />
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-3 sm:p-5 lg:p-6">
      <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row gap-5">
        <Sidebar
          locations={savedCities.map((city) => ({
            city,
            country: data && data.current.city === city ? data.current.country : "",
            temp: data && data.current.city === city ? data.current.temperature : 0,
            icon: data && data.current.city === city ? data.current.conditionIcon : "cloud" as const,
            active: city === activeCity,
          }))}
          onSelectLocation={handleSelectCity}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          unit={unit}
          searchResults={searchResults}
        />

        <main className="flex-1 min-w-0 flex flex-col gap-5">
          <Header
            city={data?.current.city || activeCity}
            country={data?.current.country || ""}
            date={data?.current.date || ""}
            unit={unit}
            onToggleUnit={() => setUnit((u) => (u === "C" ? "F" : "C"))}
            isDark={isDark}
            onToggleTheme={() => setIsDark((d) => !d)}
            onRefresh={() => refetch()}
          />

          {data?.alerts && data.alerts.length > 0 && (
            <WeatherAlerts alerts={data.alerts} />
          )}

          <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
            <div className="xl:col-span-2">
              <CurrentWeather data={data!.current} unit={unit} />
            </div>
            <div className="xl:col-span-3">
              <Highlights data={data!.current} />
            </div>
          </div>

          <HourlyForecast hourly={data!.hourly} unit={unit} />
          <Forecast forecast={data!.forecast} unit={unit} />
          <WeatherMap />
          <WeatherChart forecast={data!.forecast} />
        </main>
      </div>
    </div>
  );
};

export default Index;
