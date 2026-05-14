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