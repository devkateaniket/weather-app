import { Sun, Cloud, CloudRain, CloudSnow, CloudLightning, CloudSun } from "lucide-react";

interface WeatherIconProps {
  icon: "sun" | "cloud-sun" | "cloud" | "cloud-rain" | "cloud-snow" | "cloud-lightning";
  size?: number;
  className?: string;
}

const WeatherIcon = ({ icon, size = 24, className = "" }: WeatherIconProps) => {
  const iconMap = {
    sun: Sun,
    "cloud-sun": CloudSun,
    cloud: Cloud,
    "cloud-rain": CloudRain,
    "cloud-snow": CloudSnow,
    "cloud-lightning": CloudLightning,
  };

  const Icon = iconMap[icon];
  
  const colorMap: Record<string, string> = {
    sun: "text-weather-sun",
    "cloud-sun": "text-weather-sun",
    cloud: "text-weather-cloud",
    "cloud-rain": "text-weather-rain",
    "cloud-snow": "text-weather-cloud",
    "cloud-lightning": "text-weather-rain",
  };

  return <Icon size={size} className={`${colorMap[icon]} ${className}`} />;
};

export default WeatherIcon;
