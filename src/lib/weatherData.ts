export interface AqiInfo {
  epaIndex: number | null;
  category: string;
  shortLabel: string;
  pm25: number | null;
  pm10: number | null;
  healthMessage: string;
}

export interface WeatherData {
  city: string;
  country: string;
  date: string;
  temperature: number;
  feelsLike: number;
  condition: string;
  conditionIcon: "sun" | "cloud-sun" | "cloud" | "cloud-rain" | "cloud-snow" | "cloud-lightning";
  humidity: number;
  windSpeed: number;
  windDirection: string;
  pressure: number;
  visibility: number;
  uvIndex: number;
  sunrise: string;
  sunset: string;
  rainfall: number;
  /** Present when the API returns air quality (forecast with aqi=yes). */
  aqi?: AqiInfo | null;
}

export interface ForecastDay {
  day: string;
  icon: "sun" | "cloud-sun" | "cloud" | "cloud-rain" | "cloud-snow" | "cloud-lightning";
  high: number;
  low: number;
  condition: string;
  /** Total precipitation for the day (mm), from API daily total or summed hourly. */
  totalPrecipMm?: number;
  /** Max wind speed for the day (km/h). */
  maxWindKph?: number;
  /** Average humidity (%). */
  avgHumidity?: number;
  /** Daily UV index when provided by the API. */
  dailyUv?: number;
}

export interface HourlyForecast {
  time: string;
  temp: number;
  icon: "sun" | "cloud-sun" | "cloud" | "cloud-rain" | "cloud-snow" | "cloud-lightning";
}

export interface SavedLocation {
  city: string;
  country: string;
  temp: number;
  icon: "sun" | "cloud-sun" | "cloud" | "cloud-rain" | "cloud-snow" | "cloud-lightning";
  active?: boolean;
}

export const mockWeather: WeatherData = {
  city: "London",
  country: "United Kingdom",
  date: "Thursday, 12 Oct 2023",
  temperature: 18,
  feelsLike: 16,
  condition: "Mostly Sunny",
  conditionIcon: "cloud-sun",
  humidity: 85,
  windSpeed: 7.43,
  windDirection: "NW",
  pressure: 1013,
  visibility: 5,
  uvIndex: 4,
  sunrise: "5:02 AM",
  sunset: "6:30 PM",
  rainfall: 0,
};

export const mockForecast: ForecastDay[] = [
  { day: "MON", icon: "cloud-sun", high: 24, low: 12, condition: "Partly Cloudy" },
  { day: "TUE", icon: "cloud", high: 21, low: 14, condition: "Cloudy" },
  { day: "WED", icon: "cloud-rain", high: 18, low: 15, condition: "Rainy" },
  { day: "THU", icon: "cloud", high: 20, low: 12, condition: "Overcast" },
  { day: "FRI", icon: "sun", high: 25, low: 16, condition: "Sunny" },
  { day: "SAT", icon: "sun", high: 28, low: 18, condition: "Sunny" },
  { day: "SUN", icon: "cloud-sun", high: 26, low: 17, condition: "Partly Cloudy" },
];

export const mockHourly: HourlyForecast[] = [
  { time: "Now", temp: 18, icon: "cloud-sun" },
  { time: "1PM", temp: 19, icon: "sun" },
  { time: "2PM", temp: 20, icon: "sun" },
  { time: "3PM", temp: 20, icon: "cloud-sun" },
  { time: "4PM", temp: 19, icon: "cloud" },
  { time: "5PM", temp: 18, icon: "cloud" },
  { time: "6PM", temp: 17, icon: "cloud-sun" },
  { time: "7PM", temp: 16, icon: "cloud" },
];

export const mockLocations: SavedLocation[] = [
  { city: "London", country: "United Kingdom", temp: 18, icon: "cloud-sun", active: true },
  { city: "New York", country: "United States", temp: 22, icon: "cloud", active: false },
  { city: "Dubai", country: "UAE", temp: 34, icon: "sun", active: false },
  { city: "Tokyo", country: "Japan", temp: 19, icon: "cloud-sun", active: false },
];

export const mockTrendData = [
  { name: "Mon", temp: 18, humidity: 65 },
  { name: "Tue", temp: 21, humidity: 70 },
  { name: "Wed", temp: 16, humidity: 80 },
  { name: "Thu", temp: 20, humidity: 75 },
  { name: "Fri", temp: 24, humidity: 60 },
  { name: "Sat", temp: 28, humidity: 55 },
  { name: "Sun", temp: 26, humidity: 58 },
];
