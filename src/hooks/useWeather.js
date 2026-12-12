import { useState, useEffect, useCallback, useRef } from 'react';
import { defaultWeatherConfig, weatherCodeMap } from '../config/weather';

const CACHE_KEY = 'nothing_os_weather_cache';
const CACHE_DURATION_MS = 30 * 60 * 1000; // 30 minutes

export const useWeather = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isGps, setIsGps] = useState(false);

  // Active coordinates ref
  const coordsRef = useRef({
    latitude: defaultWeatherConfig.latitude,
    longitude: defaultWeatherConfig.longitude,
    locationName: `${defaultWeatherConfig.city}, ${defaultWeatherConfig.region}`,
    isGps: false,
  });

  // Parse Open-Meteo response into clean widget model
  const parseWeatherData = (apiResult, locationName, gpsFlag) => {
    const current = apiResult.current || {};
    const daily = apiResult.daily || {};
    const hourly = apiResult.hourly || {};

    const code = current.weather_code ?? 0;
    const weatherInfo = weatherCodeMap[code] || { label: 'Cerah', icon: 'Sun' };

    // Hourly forecast for the next 4 hours
    const currentHourIndex = new Date().getHours();
    const next4Hours = [];
    if (hourly.time && hourly.weather_code) {
      for (let i = 1; i <= 4; i++) {
        const targetIdx = currentHourIndex + i;
        if (hourly.time[targetIdx]) {
          const rawTime = hourly.time[targetIdx];
          const hourNum = new Date(rawTime).getHours();
          const hourCode = hourly.weather_code[targetIdx] ?? 0;
          const hourInfo = weatherCodeMap[hourCode] || { label: 'Cerah', icon: 'Sun' };
          next4Hours.push({
            time: `${String(hourNum).padStart(2, '0')}:00`,
            hour: `${hourNum}`,
            iconName: hourInfo.icon,
            label: hourInfo.label,
          });
        }
      }
    }

    return {
      temp: Math.round(current.temperature_2m ?? 27),
      apparentTemp: Math.round(current.apparent_temperature ?? 29),
      tempMax: Math.round(daily.temperature_2m_max?.[0] ?? 31),
      tempMin: Math.round(daily.temperature_2m_min?.[0] ?? 23),
      condition: weatherInfo.label,
      iconName: weatherInfo.icon,
      locationName: locationName || `${defaultWeatherConfig.city}, ${defaultWeatherConfig.region}`,
      isGps: gpsFlag,
      hourly: next4Hours,
    };
  };

  // Core fetch function
  const fetchWeather = useCallback(async (latitude, longitude, locationName, gpsFlag, isManualRefresh = false) => {
    if (isManualRefresh) setIsRefreshing(true);
    else setLoading(true);
    setError(null);

    // 1. Check local storage cache first
    try {
      const cachedStr = localStorage.getItem(CACHE_KEY);
      if (cachedStr) {
        const cached = JSON.parse(cachedStr);
        const age = Date.now() - cached.timestamp;
        const sameCoords =
          Math.abs(cached.latitude - latitude) < 0.05 &&
          Math.abs(cached.longitude - longitude) < 0.05;

        // If fresh and offline or not manual refresh
        if (sameCoords && (!navigator.onLine || (age < CACHE_DURATION_MS && !isManualRefresh))) {
          setData(cached.data);
          setIsGps(cached.data.isGps);
          setLoading(false);
          setIsRefreshing(false);
          return;
        }
      }
    } catch (_) {}

    // 2. Fetch fresh data from Open-Meteo
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,weather_code&hourly=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=2`;
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);

      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (!res.ok) throw new Error('Gagal memuat cuaca');

      const json = await res.json();
      const parsed = parseWeatherData(json, locationName, gpsFlag);

      setData(parsed);
      setIsGps(gpsFlag);

      // Save to localStorage cache
      try {
        localStorage.setItem(
          CACHE_KEY,
          JSON.stringify({
            timestamp: Date.now(),
            latitude,
            longitude,
            data: parsed,
          })
        );
      } catch (_) {}
    } catch (err) {
      // Offline fallback: load any cached data if available
      try {
        const cachedStr = localStorage.getItem(CACHE_KEY);
        if (cachedStr) {
          const cached = JSON.parse(cachedStr);
          setData(cached.data);
          setIsGps(cached.data.isGps);
        } else {
          setError('Data tidak tersedia');
        }
      } catch (_) {
        setError('Data tidak tersedia');
      }
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Initial load with default coordinates (no blocking geolocation prompt on mount)
  useEffect(() => {
    fetchWeather(
      coordsRef.current.latitude,
      coordsRef.current.longitude,
      coordsRef.current.locationName,
      coordsRef.current.isGps
    );
  }, [fetchWeather]);

  // Request user Geolocation on-demand (e.g. user taps to switch source)
  const toggleSource = useCallback(async () => {
    if (isGps) {
      // Switch back to Default City
      coordsRef.current = {
        latitude: defaultWeatherConfig.latitude,
        longitude: defaultWeatherConfig.longitude,
        locationName: `${defaultWeatherConfig.city}, ${defaultWeatherConfig.region}`,
        isGps: false,
      };
      await fetchWeather(
        coordsRef.current.latitude,
        coordsRef.current.longitude,
        coordsRef.current.locationName,
        false,
        true
      );
      return;
    }

    // Switch to GPS Location
    if (!navigator.geolocation) {
      alert('Perangkat tidak mendukung geolokasi');
      return;
    }

    setIsRefreshing(true);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        let locName = 'Lokasi GPS';

        // Reverse geocoding via BigDataCloud client API (free, no API key)
        try {
          const geoRes = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=id`,
            { signal: AbortSignal.timeout(4000) }
          );
          if (geoRes.ok) {
            const geoJson = await geoRes.json();
            const city = geoJson.city || geoJson.locality || geoJson.principalSubdivision;
            const state = geoJson.principalSubdivision || geoJson.countryName;
            if (city && state) locName = `${city}, ${state}`;
            else if (city) locName = city;
          }
        } catch (_) {}

        coordsRef.current = {
          latitude: lat,
          longitude: lon,
          locationName: locName,
          isGps: true,
        };

        await fetchWeather(lat, lon, locName, true, true);
      },
      () => {
        // Fallback to default city if permission denied or error
        fetchWeather(
          defaultWeatherConfig.latitude,
          defaultWeatherConfig.longitude,
          `${defaultWeatherConfig.city}, ${defaultWeatherConfig.region}`,
          false,
          true
        );
      },
      { timeout: 8000 }
    );
  }, [isGps, fetchWeather]);

  // Refresh current data
  const refresh = useCallback(() => {
    fetchWeather(
      coordsRef.current.latitude,
      coordsRef.current.longitude,
      coordsRef.current.locationName,
      coordsRef.current.isGps,
      true
    );
  }, [fetchWeather]);

  return {
    data,
    loading,
    error,
    isRefreshing,
    isGps,
    refresh,
    toggleSource,
  };
};

export default useWeather;
