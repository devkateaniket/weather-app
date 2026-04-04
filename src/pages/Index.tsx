import { useState, useEffect, useCallback, useRef } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import CurrentWeather from "@/components/CurrentWeather";
import Highlights from "@/components/Highlights";
import Forecast from "@/components/Forecast";
import HourlyForecast from "@/components/HourlyForecast";
import WeatherMap from "@/components/WeatherMap";
import WeatherChart from "@/components/WeatherChart";
import WeatherAlerts from "@/components/WeatherAlerts";
import { useWeatherData, useMultiCityWeather } from "@/hooks/useWeather";
import { useGeolocation } from "@/hooks/useGeolocation";
import { searchCities } from "@/lib/weatherApi";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const DEFAULT_CITIES = ["Mumbai", "Pune", "Delhi", "Bangalore"];

const Index = () => {
  const [unit, setUnit] = useState<"C" | "F">("C");
  const [isDark, setIsDark] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCity, setActiveCity] = useState("");
  const [savedCities] = useState(DEFAULT_CITIES);
  const [searchResults, setSearchResults] = useState<{ name: string; country: string }[]>([]);
  const hasSetInitialLocation = useRef(false);

  // GPS location detection
  const { locationQuery, isLocating, isGpsLocation, error: geoError, requestLocation } = useGeolocation();

  // Set activeCity from geolocation on first resolve
  useEffect(() => {
    if (!isLocating && locationQuery && !hasSetInitialLocation.current) {
      hasSetInitialLocation.current = true;
      setActiveCity(locationQuery);

      if (isGpsLocation) {
        toast.success("📍 Using your current location", {
          description: "Weather data loaded for your area",
        });
      } else if (geoError) {
        toast.info("📍 Showing weather for Mumbai", {
          description: geoError + ". Defaulting to Mumbai.",
        });
      }
    }
  }, [isLocating, locationQuery, isGpsLocation, geoError]);

  // Active city weather (main panel)
  const { data, isLoading, isError, refetch } = useWeatherData(activeCity);

  // Each saved city fetches its own weather independently for the sidebar
  const cityWeatherResults = useMultiCityWeather(savedCities);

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

  const handleUseMyLocation = useCallback(() => {
    hasSetInitialLocation.current = false;
    requestLocation();
  }, [requestLocation]);

  // Build sidebar locations from per-city query results (real temperatures)
  const sidebarLocations = savedCities.map((city, i) => {
    const result = cityWeatherResults[i];
    return {
      city,
      country: result?.data?.country ?? "",
      temp: result?.data?.temp ?? 0,
      icon: (result?.data?.icon ?? "cloud") as
        | "sun"
        | "cloud-sun"
        | "cloud"
        | "cloud-rain"
        | "cloud-snow"
        | "cloud-lightning",
      active: city === activeCity,
    };
  });

  const isMainLoading = isLocating || !activeCity || isLoading;

  return (
    <div className="min-h-screen bg-background p-3 sm:p-5 lg:p-6">
      <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row gap-5">
        {/* Sidebar always rendered so cities load in the background */}
        <Sidebar
          locations={sidebarLocations}
          onSelectLocation={handleSelectCity}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          unit={unit}
          searchResults={searchResults}
        />

        <main className="flex-1 min-w-0 flex flex-col gap-5">
          {isMainLoading ? (
            /* Skeleton panels while locating / fetching */
            <>
              {isLocating && (
                <div className="glass-card rounded-2xl p-4 flex items-center gap-3">
                  <Loader2 className="animate-spin text-primary" size={20} />
                  <span className="text-sm text-muted-foreground">
                    Detecting your location…
                  </span>
                </div>
              )}
              <Skeleton className="h-16 rounded-2xl" />
              <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
                <Skeleton className="xl:col-span-2 h-48 rounded-2xl" />
                <Skeleton className="xl:col-span-3 h-48 rounded-2xl" />
              </div>
              <Skeleton className="h-32 rounded-2xl" />
              <Skeleton className="h-40 rounded-2xl" />
              <Skeleton className="h-64 rounded-2xl" />
              <Skeleton className="h-64 rounded-2xl" />
            </>
          ) : (
            /* Full dashboard once data is ready */
            <>
              <Header
                city={data?.current.city || activeCity}
                country={data?.current.country || ""}
                date={data?.current.date || ""}
                unit={unit}
                onToggleUnit={() => setUnit((u) => (u === "C" ? "F" : "C"))}
                isDark={isDark}
                onToggleTheme={() => setIsDark((d) => !d)}
                onRefresh={() => refetch()}
                onUseMyLocation={handleUseMyLocation}
                isGpsLocation={isGpsLocation}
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
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default Index;
