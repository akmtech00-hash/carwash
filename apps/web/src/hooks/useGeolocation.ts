'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

interface GeolocationState {
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  error: string | null;
  loading: boolean;
}

interface UseGeolocationOptions {
  enableHighAccuracy?: boolean;
  throttleMs?: number;
  onLocation?: (lat: number, lng: number) => void;
}

export default function useGeolocation(options: UseGeolocationOptions = {}) {
  const {
    enableHighAccuracy = true,
    throttleMs = 10000,
    onLocation,
  } = options;

  const [state, setState] = useState<GeolocationState>({
    lat: null,
    lng: null,
    accuracy: null,
    error: null,
    loading: true,
  });

  const watchIdRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);
  const onLocationRef = useRef(onLocation);
  onLocationRef.current = onLocation;

  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  const startTracking = useCallback(() => {
    if (!navigator.geolocation) {
      setState((s) => ({ ...s, error: 'Geolocation not supported', loading: false }));
      return;
    }

    setState((s) => ({ ...s, loading: true, error: null }));

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const now = Date.now();

        setState({
          lat: latitude,
          lng: longitude,
          accuracy,
          error: null,
          loading: false,
        });

        if (now - lastUpdateRef.current >= throttleMs) {
          lastUpdateRef.current = now;
          onLocationRef.current?.(latitude, longitude);
        }
      },
      (err) => {
        setState((s) => ({
          ...s,
          error: err.message,
          loading: false,
        }));
      },
      {
        enableHighAccuracy,
        maximumAge: 5000,
        timeout: 15000,
      }
    );
  }, [enableHighAccuracy, throttleMs]);

  useEffect(() => {
    startTracking();
    return stopTracking;
  }, [startTracking, stopTracking]);

  return { ...state, startTracking, stopTracking };
}
