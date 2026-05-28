import type { AqiInfo } from "@/lib/weatherData";

export type ApiAirQuality = {
  co?: number;
  no2?: number;
  o3?: number;
  so2?: number;
  pm2_5?: number;
  pm10?: number;
  "us-epa-index"?: number;
  "gb-defra-index"?: number;
};

const EPA_LEVELS: Record<
  number,
  { category: string; shortLabel: string; healthMessage: string }
> = {
  1: {
    category: "Good",
    shortLabel: "Good",
    healthMessage:
      "Air quality is satisfactory. Outdoor activities are fine for everyone.",
  },
  2: {
    category: "Moderate",
    shortLabel: "Moderate",
    healthMessage:
      "Acceptable for most people. Unusually sensitive individuals should consider limiting prolonged outdoor exertion.",
  },
  3: {
    category: "Unhealthy for sensitive groups",
    shortLabel: "Sensitive",
    healthMessage:
      "Children, older adults, and people with lung/heart disease should reduce prolonged or heavy outdoor exertion.",
  },
  4: {
    category: "Unhealthy",
    shortLabel: "Unhealthy",
    healthMessage:
      "Everyone may begin to feel effects; sensitive groups may feel more serious effects. Limit time outdoors.",
  },
  5: {
    category: "Very unhealthy",
    shortLabel: "Very unhealthy",
    healthMessage:
      "Health alert: everyone may experience more serious effects. Avoid outdoor activities.",
  },
  6: {
    category: "Hazardous",
    shortLabel: "Hazardous",
    healthMessage:
      "Emergency conditions. Everyone should avoid all outdoor exertion and stay indoors when possible.",
  },
};

export function buildAqiInfo(aq: ApiAirQuality | undefined | null): AqiInfo | null {
  if (!aq) return null;
  const epa = aq["us-epa-index"];
  if (epa === undefined || epa === null || epa < 1) {
    const pm = aq.pm2_5;
    if (pm === undefined) return null;
    return {
      epaIndex: null,
      category: "PM2.5 only",
      shortLabel: "Estimate",
      pm25: Math.round(pm * 10) / 10,
      pm10: aq.pm10 != null ? Math.round(aq.pm10 * 10) / 10 : null,
      healthMessage:
        "EPA index not provided for this location. Use PM2.5 as a rough guide; lower is better.",
    };
  }
  const level = EPA_LEVELS[epa] ?? EPA_LEVELS[1];
  return {
    epaIndex: epa,
    category: level.category,
    shortLabel: level.shortLabel,
    pm25: aq.pm2_5 != null ? Math.round(aq.pm2_5 * 10) / 10 : null,
    pm10: aq.pm10 != null ? Math.round(aq.pm10 * 10) / 10 : null,
    healthMessage: level.healthMessage,
  };
}
