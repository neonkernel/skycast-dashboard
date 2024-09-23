/**
 * mockData.ts
 * Built-in demo data so the dashboard works without a real API key.
 * Demonstrates New York weather.
 */

import type { CurrentWeather, WeatherForecast, SearchResult } from '@/types/weather';

const NOW = Math.floor(Date.now() / 1000);
const HOUR = 3600;

export const MOCK_SEARCH: SearchResult[] = [
  { name: 'New York', country: 'US', state: 'New York', lat: 40.7128, lon: -74.006 },
  { name: 'Los Angeles', country: 'US', state: 'California', lat: 34.0522, lon: -118.2437 },
  { name: 'Chicago', country: 'US', state: 'Illinois', lat: 41.8781, lon: -87.6298 },
  { name: 'Houston', country: 'US', state: 'Texas', lat: 29.7604, lon: -95.3698 },
  { name: 'London', country: 'GB', lat: 51.5074, lon: -0.1278 },
  { name: 'Tokyo', country: 'JP', lat: 35.6762, lon: 139.6503 },
  { name: 'Sydney', country: 'AU', lat: -33.8688, lon: 151.2093 },
  { name: 'Paris', country: 'FR', lat: 48.8566, lon: 2.3522 },
];

export const MOCK_CURRENT: CurrentWeather = {
  city: 'New York',
  country: 'US',
  coordinates: { lat: 40.7128, lon: -74.006 },
  temperature: 18.4,
  feelsLike: 17.1,
  tempMin: 14.2,
  tempMax: 21.8,
  humidity: 62,
  pressure: 1013,
  windSpeed: 5.2,
  windDeg: 230,
  windGust: 8.1,
  visibility: 10000,
  cloudiness: 40,
  uvIndex: 4,
  sunrise: NOW - 5 * HOUR,
  sunset: NOW + 6 * HOUR,
  timezone: -18000,
  conditions: [{ id: 802, main: 'Clouds', description: 'scattered clouds', icon: '03d' }],
  fetchedAt: Date.now(),
};

// Generate 48 hours of fake hourly data
const generateHourly = () => {
  const temps = [
    15, 14, 14, 13, 13, 13, 14, 15, 16, 17, 18, 19, 20, 21, 21, 20,
    19, 18, 17, 17, 16, 16, 15, 15, 15, 14, 14, 13, 13, 14, 15, 16,
    17, 18, 19, 20, 21, 22, 22, 21, 20, 19, 18, 17, 16, 16, 15, 15,
  ];
  const pops = [
    0, 0, 0, 0.1, 0.1, 0.2, 0.3, 0.3, 0.2, 0.1, 0, 0, 0, 0, 0, 0,
    0.1, 0.2, 0.4, 0.5, 0.4, 0.3, 0.2, 0.1, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0.1, 0.1, 0.2, 0.2, 0.1, 0, 0, 0,
  ];