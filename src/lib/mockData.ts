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
  const icons = ['01d', '02d', '03d', '04d', '09d', '10d', '01n', '02n', '03n'];

  return temps.map((temp, i) => ({
    dt: NOW + i * HOUR,
    temperature: temp + (Math.random() - 0.5) * 2,
    feelsLike: temp - 1.2,
    humidity: 55 + Math.round(Math.random() * 20),
    windSpeed: 3 + Math.random() * 5,
    pop: pops[i],
    conditions: [{
      id: 800,
      main: pops[i] > 0.3 ? 'Rain' : 'Clouds',
      description: pops[i] > 0.3 ? 'light rain' : 'scattered clouds',
      icon: icons[i % icons.length],
    }],
  }));
};

// Generate 7-day daily forecasts
const generateDaily = () => {
  const days = [
    { min: 13, max: 21, pop: 0.1, uvi: 4, summary: 'Partly cloudy with mild temperatures' },
    { min: 11, max: 19, pop: 0.4, uvi: 3, summary: 'Chance of afternoon showers' },
    { min: 10, max: 17, pop: 0.7, uvi: 2, summary: 'Rainy day, carry an umbrella' },
    { min: 12, max: 20, pop: 0.2, uvi: 5, summary: 'Clearing skies through the day' },
    { min: 14, max: 23, pop: 0.0, uvi: 6, summary: 'Sunny and warm' },
    { min: 15, max: 24, pop: 0.0, uvi: 7, summary: 'Beautiful sunny day' },
    { min: 13, max: 22, pop: 0.2, uvi: 5, summary: 'Mostly sunny, slight breeze' },
  ];

  return days.map((d, i) => ({
    dt: NOW + i * 24 * HOUR,
    tempMin: d.min,
    tempMax: d.max,
    humidity: 55 + i * 3,
    windSpeed: 3 + i * 0.5,
    pop: d.pop,
    uvIndex: d.uvi,
    conditions: [{
      id: d.pop > 0.5 ? 500 : d.pop > 0.2 ? 802 : 800,
      main: d.pop > 0.5 ? 'Rain' : d.pop > 0.2 ? 'Clouds' : 'Clear',
      description: d.pop > 0.5 ? 'moderate rain' : d.pop > 0.2 ? 'scattered clouds' : 'clear sky',
      icon: d.pop > 0.5 ? '10d' : d.pop > 0.2 ? '03d' : '01d',
    }],
    summary: d.summary,
  }));
};

export const MOCK_FORECAST: WeatherForecast = {
  city: 'New York',
  country: 'US',
  coordinates: { lat: 40.7128, lon: -74.006 },
  hourly: generateHourly(),
  daily: generateDaily(),
  fetchedAt: Date.now(),
};
