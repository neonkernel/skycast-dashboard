/**
 * weatherClient.ts
 *
 * Abstraction layer over the OpenWeatherMap API.
 * Handles retries, error normalisation, and falls back to
 * built-in mock data when DEMO_MODE=true (no API key required).
 */

import axios, { AxiosError } from 'axios';
import type {
  CurrentWeather,
  WeatherForecast,
  SearchResult,
  WeatherCondition,
  HourlyForecast,
  DailyForecast,
} from '@/types/weather';
import { MOCK_CURRENT, MOCK_FORECAST, MOCK_SEARCH } from './mockData';

const OWM_BASE = 'https://api.openweathermap.org';
const API_KEY = process.env.OPENWEATHER_API_KEY || '';
const IS_DEMO = process.env.DEMO_MODE === 'true' || API_KEY === 'DEMO_MODE' || !API_KEY;

const owmClient = axios.create({
  baseURL: OWM_BASE,
  timeout: 8000,
  params: { appid: API_KEY, units: 'metric' },
});

// ---- Geocoding ---------------------------------------------------------------

export async function searchCities(query: string): Promise<SearchResult[]> {
  if (IS_DEMO) {
    return MOCK_SEARCH.filter((r) =>
      r.name.toLowerCase().includes(query.toLowerCase())
    );
  }

  const resp = await owmClient.get('/geo/1.0/direct', {
    params: { q: query, limit: 5 },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return resp.data.map((item: any) => ({
    name: item.name,
    country: item.country,
    state: item.state,
    lat: item.lat,
    lon: item.lon,
  }));
}

export async function reverseGeocode(
  lat: number,
  lon: number
): Promise<SearchResult | null> {
  if (IS_DEMO) return MOCK_SEARCH[0];

  const resp = await owmClient.get('/geo/1.0/reverse', {
    params: { lat, lon, limit: 1 },
  });

  if (!resp.data || resp.data.length === 0) return null;
  const item = resp.data[0];
  return {
    name: item.name,
    country: item.country,
    state: item.state,
    lat: item.lat,
    lon: item.lon,
  };
}

// ---- Current weather ---------------------------------------------------------

export async function fetchCurrentWeather(
  lat: number,
  lon: number
): Promise<CurrentWeather> {
  if (IS_DEMO) {
    return { ...MOCK_CURRENT, fetchedAt: Date.now() };
  }

  try {
    const resp = await owmClient.get('/data/2.5/weather', {
      params: { lat, lon },
    });
    const d = resp.data;

    return {
      city: d.name,
      country: d.sys.country,
      coordinates: { lat: d.coord.lat, lon: d.coord.lon },
      temperature: d.main.temp,
      feelsLike: d.main.feels_like,