import { useState, useEffect, useCallback } from "react";

const FALLBACK_CITY = "Mumbai";

interface GeolocationState {
  /** Either "lat,lon" string or a city name (fallback) */
  locationQuery: string;
  isLocating: boolean;
  isGpsLocation: boolean;
  error: string | null;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    locationQuery: "",
    isLocating: true,
    isGpsLocation: false,
    error: null,
  });

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setState({
        locationQuery: FALLBACK_CITY,
        isLocating: false,
        isGpsLocation: false,
        error: "Geolocation is not supported by your browser",
      });
      return;
    }

    setState((prev) => ({ ...prev, isLocating: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setState({
          locationQuery: `${latitude},${longitude}`,
          isLocating: false,
          isGpsLocation: true,
          error: null,
        });
      },
      (err) => {
        let errorMsg = "Unable to retrieve your location";
        if (err.code === err.PERMISSION_DENIED) {
          errorMsg = "Location permission denied";
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          errorMsg = "Location information unavailable";
        } else if (err.code === err.TIMEOUT) {
          errorMsg = "Location request timed out";
        }

        setState({
          locationQuery: FALLBACK_CITY,
          isLocating: false,
          isGpsLocation: false,
          error: errorMsg,
        });
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 5 * 60 * 1000, // cache for 5 min
      }
    );
  }, []);

  // Auto-request on mount
  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  return {
    ...state,
    requestLocation,
  };
}
