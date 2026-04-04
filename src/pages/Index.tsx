import { useState, useEffect } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import CurrentWeather from "@/components/CurrentWeather";
import Highlights from "@/components/Highlights";
import Forecast from "@/components/Forecast";
import HourlyForecast from "@/components/HourlyForecast";
import WeatherMap from "@/components/WeatherMap";
import WeatherChart from "@/components/WeatherChart";
import {
  mockWeather,
  mockForecast,
  mockHourly,
  mockLocations,
} from "@/lib/weatherData";

const Index = () => {
  const [unit, setUnit] = useState<"C" | "F">("C");
  const [isDark, setIsDark] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCity, setActiveCity] = useState("London");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  const locations = mockLocations.map((loc) => ({
    ...loc,
    active: loc.city === activeCity,
  }));

  return (
    <div className="min-h-screen bg-background p-3 sm:p-5 lg:p-6">
      <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row gap-5">
        <Sidebar
          locations={locations}
          onSelectLocation={setActiveCity}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          unit={unit}
        />

        <main className="flex-1 min-w-0 flex flex-col gap-5">
          <Header
            city={mockWeather.city}
            country={mockWeather.country}
            date={mockWeather.date}
            unit={unit}
            onToggleUnit={() => setUnit((u) => (u === "C" ? "F" : "C"))}
            isDark={isDark}
            onToggleTheme={() => setIsDark((d) => !d)}
          />

          <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
            <div className="xl:col-span-2">
              <CurrentWeather data={mockWeather} unit={unit} />
            </div>
            <div className="xl:col-span-3">
              <Highlights data={mockWeather} />
            </div>
          </div>

          <HourlyForecast hourly={mockHourly} unit={unit} />
          <Forecast forecast={mockForecast} unit={unit} />
          <WeatherMap />
          <WeatherChart />
        </main>
      </div>
    </div>
  );
};

export default Index;
