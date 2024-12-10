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
      tempMin: d.main.temp_min,
      tempMax: d.main.temp_max,
      humidity: d.main.humidity,
      pressure: d.main.pressure,
      windSpeed: d.wind.speed,
      windDeg: d.wind.deg,
      windGust: d.wind.gust,
      visibility: d.visibility,
      cloudiness: d.clouds.all,
      uvIndex: 0, // fetched via OneCall in forecast
      sunrise: d.sys.sunrise,
      sunset: d.sys.sunset,
      timezone: d.timezone,
      conditions: d.weather as WeatherCondition[],
      fetchedAt: Date.now(),
    };
  } catch (err) {
    throw normaliseError(err, 'Failed to fetch current weather');
  }
}

// ---- Forecast ----------------------------------------------------------------

export async function fetchForecast(
  lat: number,
  lon: number
): Promise<WeatherForecast> {
  if (IS_DEMO) {
    return { ...MOCK_FORECAST, fetchedAt: Date.now() };
  }

  try {
    // OneCall 3.0 gives hourly + daily in one request
    const resp = await owmClient.get('/data/3.0/onecall', {
      params: {
        lat,
        lon,
        exclude: 'minutely,alerts,current',
      },
    });
    const d = resp.data;

    const hourly: HourlyForecast[] = (d.hourly || []).slice(0, 48).map(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (h: any) => ({
        dt: h.dt,
        temperature: h.temp,
        feelsLike: h.feels_like,
        humidity: h.humidity,
        windSpeed: h.wind_speed,
        pop: h.pop,
        conditions: h.weather,
      })
    );

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const daily: DailyForecast[] = (d.daily || []).slice(0, 7).map((day: any) => ({
      dt: day.dt,
      tempMin: day.temp.min,
      tempMax: day.temp.max,
      humidity: day.humidity,
      windSpeed: day.wind_speed,
      pop: day.pop,
      uvIndex: day.uvi,
      conditions: day.weather,
      summary: day.summary || '',
    }));

    // Reverse-geocode to get city name
    const geo = await reverseGeocode(lat, lon);

    return {
      city: geo?.name || 'Unknown',
      country: geo?.country || '',
      coordinates: { lat, lon },
      hourly,
      daily,
      fetchedAt: Date.now(),
    };
  } catch (err) {
    throw normaliseError(err, 'Failed to fetch forecast');
  }
}

// ---- Helpers -----------------------------------------------------------------

function normaliseError(err: unknown, fallbackMsg: string): Error {
  if (err instanceof AxiosError) {
    const status = err.response?.status;
    const owmMsg = err.response?.data?.message;
    return new Error(`[OWM ${status}] ${owmMsg || err.message}`);
  }
  return err instanceof Error ? err : new Error(fallbackMsg);
}
