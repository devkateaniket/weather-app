import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { useAuth } from "@/contexts/AuthContext";
import { fetchUserProfile, updateUserProfile } from "@/lib/api";
import CurrentWeather from "@/components/CurrentWeather";
import Highlights from "@/components/Highlights";
import Forecast from "@/components/Forecast";
import HourlyForecast from "@/components/HourlyForecast";
import WeatherMap from "@/components/WeatherMap";
import WeatherChart from "@/components/WeatherChart";
import WeatherAlerts from "@/components/WeatherAlerts";
import { AirQualityCard } from "@/components/AirQualityCard";
import { useWeatherData, useMultiCityWeather } from "@/hooks/useWeather";
import { useGeolocation } from "@/hooks/useGeolocation";
import { searchCities, transformHourlyFlexible } from "@/lib/weatherApi";
import {
  looksLikeLatLonQuery,
  persistLastLocationQuery,
  persistResolvedPlace,
} from "@/lib/lastLocation";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** Unambiguous queries so sidebar shows the correct country (e.g. Delhi → India, not Canada). */
const DEFAULT_CITIES = ["Mumbai, India", "Pune, India", "Delhi, India", "Bangalore, India"];

const Index = () => {
  const { user } = useAuth();
  const [unit, setUnit] = useState<"C" | "F">("C");
  const [isDark, setIsDark] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCity, setActiveCity] = useState("");
  const [savedCities, setSavedCities] = useState(DEFAULT_CITIES);
  const [searchResults, setSearchResults] = useState<{ name: string; country: string }[]>([]);
  const [forecastDays, setForecastDays] = useState<1 | 3 | 7>(7);
  const [hourlyStep, setHourlyStep] = useState<1 | 3 | 6>(1);
  const hasSetInitialLocation = useRef(false);
  const profileReadyRef = useRef(false);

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

  useEffect(() => {
    if (!activeCity.trim()) return;
    if (!looksLikeLatLonQuery(activeCity)) {
      persistLastLocationQuery(activeCity);
    }
  }, [activeCity]);

  // Active city weather (main panel)
  const { data, isLoading, isError, refetch } = useWeatherData(activeCity, forecastDays);

  useEffect(() => {
    if (!data?.current) return;
    const { city, country } = data.current;
    persistResolvedPlace(city, country);
    persistLastLocationQuery(`${city}, ${country}`);
  }, [data?.current?.city, data?.current?.country]);

  const hourlySlots = useMemo(() => {
    if (!data?.raw) return [];
    const maxHours = Math.min(forecastDays * 24, 72);
    return transformHourlyFlexible(data.raw, {
      maxHours,
      stepHours: hourlyStep,
      maxSlots: 48,
    });
  }, [data?.raw, forecastDays, hourlyStep]);

  // Each saved city fetches its own weather independently for the sidebar
  const cityWeatherResults = useMultiCityWeather(savedCities);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  useEffect(() => {
    let cancelled = false;
    profileReadyRef.current = false;
    if (!user) {
      setSavedCities([...DEFAULT_CITIES]);
      return () => {
        cancelled = true;
      };
    }
    void (async () => {
      try {
        const token = await user.getIdToken();
        const profile = await fetchUserProfile(token);
        if (cancelled) return;
        if (profile.savedCities?.length) {
          setSavedCities([...profile.savedCities]);
        } else {
          setSavedCities([...DEFAULT_CITIES]);
        }
        profileReadyRef.current = true;
      } catch {
        if (!cancelled) {
          toast.error("Could not load your saved locations from the server.");
          profileReadyRef.current = false;
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    if (!user || !profileReadyRef.current) return;
    const cities = savedCities;
    const handle = window.setTimeout(() => {
      void (async () => {
        try {
          const token = await user.getIdToken();
          await updateUserProfile(token, { savedCities: cities });
        } catch {
          toast.error("Could not sync saved locations.");
        }
      })();
    }, 800);
    return () => window.clearTimeout(handle);
  }, [savedCities, user]);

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
    setSavedCities((prev) => (prev.includes(city) ? prev : [...prev, city]));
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

              <AirQualityCard aqi={data!.current.aqi} />

              <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row flex-wrap gap-4 items-start sm:items-center justify-between animate-fade-in-up">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Forecast range
                  </p>
                  <ToggleGroup
                    type="single"
                    value={String(forecastDays)}
                    onValueChange={(v) => {
                      if (v) setForecastDays(Number(v) as 1 | 3 | 7);
                    }}
                    variant="outline"
                    size="sm"
                    className="justify-start"
                  >
                    <ToggleGroupItem value="1" aria-label="One day">
                      1 day
                    </ToggleGroupItem>
                    <ToggleGroupItem value="3">3 days</ToggleGroupItem>
                    <ToggleGroupItem value="7">7 days</ToggleGroupItem>
                  </ToggleGroup>
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Hourly interval
                  </p>
                  <ToggleGroup
                    type="single"
                    value={String(hourlyStep)}
                    onValueChange={(v) => {
                      if (v) setHourlyStep(Number(v) as 1 | 3 | 6);
                    }}
                    variant="outline"
                    size="sm"
                    className="justify-start"
                  >
                    <ToggleGroupItem value="1" aria-label="Every hour">
                      1 h
                    </ToggleGroupItem>
                    <ToggleGroupItem value="3">3 h</ToggleGroupItem>
                    <ToggleGroupItem value="6">6 h</ToggleGroupItem>
                  </ToggleGroup>
                </div>
              </div>

              <HourlyForecast
                hourly={hourlySlots}
                unit={unit}
                subtitle={`Next ${Math.min(forecastDays * 24, 72)} h · one point every ${hourlyStep} h`}
              />
              <Forecast
                forecast={data!.forecast}
                unit={unit}
                title={`${forecastDays}-day forecast`}
              />
              <WeatherMap
                lat={data.mapLocation.lat}
                lon={data.mapLocation.lon}
                city={data.current.city}
                country={data.current.country}
                uvIndex={data.current.uvIndex}
                isDark={isDark}
              />
              <WeatherChart
                forecast={data!.forecast}
                title={forecastDays === 7 ? "Weekly trends" : `${forecastDays}-day trends`}
              />
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default Index;
