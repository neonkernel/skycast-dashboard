'use client';

import { useState, useEffect, useCallback } from 'react';
import { MapPin, RefreshCw, Thermometer, Wind, Droplets, Eye, Gauge, Sun } from 'lucide-react';
import type { CurrentWeather, WeatherForecast, SearchResult } from '@/types/weather';
import SearchBar from '@/components/SearchBar';
import CurrentWeatherCard from '@/components/CurrentWeatherCard';
import HourlyChart from '@/components/HourlyChart';
import DailyForecast from '@/components/DailyForecast';
import WeatherStats from '@/components/WeatherStats';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import DemoModeBanner from '@/components/DemoModeBanner';

// Default coordinates: New York City
const DEFAULT_LAT = 40.7128;
const DEFAULT_LON = -74.006;

export default function HomePage() {
  const [current, setCurrent] = useState<CurrentWeather | null>(null);
  const [forecast, setForecast] = useState<WeatherForecast | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [usingGeolocation, setUsingGeolocation] = useState(false);

  const fetchWeather = useCallback(async (lat: number, lon: number) => {
    setLoading(true);
    setError(null);

    try {
      const [currentRes, forecastRes] = await Promise.all([
        fetch(`/api/weather/current?lat=${lat}&lon=${lon}`),
        fetch(`/api/weather/forecast?lat=${lat}&lon=${lon}`),
      ]);

      if (!currentRes.ok || !forecastRes.ok) {
        throw new Error('Weather data unavailable. Please try again.');
      }

      const currentJson = await currentRes.json();
      const forecastJson = await forecastRes.json();

      if (currentJson.error) throw new Error(currentJson.error);
      if (forecastJson.error) throw new Error(forecastJson.error);

      setCurrent(currentJson.data);
      setForecast(forecastJson.data);
      setIsDemoMode(currentJson.demo || false);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  }, []);

  // Try geolocation on mount, fall back to NYC
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUsingGeolocation(true);
          fetchWeather(pos.coords.latitude, pos.coords.longitude);
        },
        () => {
          // Permission denied or unavailable – use default
          fetchWeather(DEFAULT_LAT, DEFAULT_LON);
        },
        { timeout: 5000 }
      );
    } else {
      fetchWeather(DEFAULT_LAT, DEFAULT_LON);
    }
  }, [fetchWeather]);

  // Auto-refresh every 5 minutes
  useEffect(() => {
    if (!current) return;
    const interval = setInterval(() => {
      fetchWeather(current.coordinates.lat, current.coordinates.lon);
    }, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [current, fetchWeather]);

  const handleCitySelect = (result: SearchResult) => {
    setUsingGeolocation(false);
    fetchWeather(result.lat, result.lon);
  };

  const handleRefresh = () => {
    if (current) {
      fetchWeather(current.coordinates.lat, current.coordinates.lon);
    }
  };

  return (
    <main className="min-h-screen p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-sky-500/20 border border-sky-500/30">
              <Sun className="w-6 h-6 text-sky-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">SkyCast Dashboard</h1>
              <p className="text-sm text-sky-300">
                {usingGeolocation ? (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> Using your location
                  </span>
                ) : (
                  'Real-time weather forecasts'
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {lastUpdated && (
              <span className="text-xs text-sky-400/70 hidden sm:block">
                Updated {lastUpdated.toLocaleTimeString()}
              </span>
            )}
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="p-2 rounded-xl glass-card hover:bg-white/20 transition-colors disabled:opacity-50"
              aria-label="Refresh weather"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Search */}
        <SearchBar onSelect={handleCitySelect} />

        {isDemoMode && <DemoModeBanner />}

        {/* Error state */}
        {error && (
          <div className="glass-card p-4 border-red-500/30 bg-red-500/10">
            <p className="text-red-300 text-sm">{error}</p>
          </div>
        )}

        {/* Loading skeleton */}
        {loading && <LoadingSkeleton />}

        {/* Main content */}
        {!loading && current && forecast && (
          <div className="space-y-6">
            {/* Current weather + stats grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <CurrentWeatherCard weather={current} />
              </div>
              <div className="lg:col-span-2">
                <WeatherStats weather={current} />
              </div>
            </div>

            {/* Hourly temperature chart */}
            <div className="glass-card p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Thermometer className="w-5 h-5 text-sky-400" />
                48-Hour Temperature Trend
              </h2>
              <HourlyChart forecast={forecast} />
            </div>

            {/* 7-day daily forecast */}
            <div className="glass-card p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Wind className="w-5 h-5 text-sky-400" />
                7-Day Forecast
              </h2>
              <DailyForecast forecast={forecast} />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
