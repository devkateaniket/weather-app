import { WeatherData } from "@/lib/weatherData";
import { Wind, Droplets, Sunrise, Sunset, Gauge, Eye } from "lucide-react";

interface HighlightsProps {
  data: WeatherData;
}

const HighlightCard = ({
  icon: Icon,
  label,
  value,
  sublabel,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sublabel?: string;
}) => (
  <div className="glass-card rounded-xl p-4 flex flex-col items-center justify-center text-center hover:glow-sm transition-all duration-300 group">
    <Icon size={20} className="text-primary mb-2 group-hover:scale-110 transition-transform" />
    <p className="text-xs text-muted-foreground font-medium">{label}</p>
    <p className="text-xl font-bold text-foreground mt-1">{value}</p>
    {sublabel && <p className="text-xs text-muted-foreground mt-0.5">{sublabel}</p>}
  </div>
);

const Highlights = ({ data }: HighlightsProps) => (
  <div className="animate-fade-in-up animation-delay-100">
    <h2 className="text-lg font-bold text-foreground mb-3">Today's Highlight</h2>
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
      <HighlightCard icon={Wind} label="Wind Status" value={`${data.windSpeed} km/h`} sublabel="9:00 AM" />
      <HighlightCard icon={Droplets} label="Humidity" value={`${data.humidity} %`} sublabel="Humidity is good" />
      <HighlightCard icon={Sunrise} label="Sunrise" value={data.sunrise} />
      <HighlightCard icon={Gauge} label="Pressure" value={`${Math.round(data.pressure)} mb`} sublabel="Sea level" />
      <HighlightCard icon={Eye} label="Visibility" value={`${data.visibility} km`} sublabel="9:00 AM" />
      <HighlightCard icon={Sunset} label="Sunset" value={data.sunset} />
    </div>
  </div>
);

export default Highlights;
