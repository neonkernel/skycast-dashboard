'use client';

import { Wind, Droplets, Eye, Gauge, Sun, Cloud } from 'lucide-react';
import type { CurrentWeather } from '@/types/weather';

interface Props {
  weather: CurrentWeather;
}

const AQI_LABELS = ['', 'Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
const AQI_COLORS = ['', 'text-green-400', 'text-yellow-400', 'text-orange-400', 'text-red-400', 'text-red-600'];

function StatCard({ icon, label, value, subValue }: {
  icon: React.ReactNode;
  label: string;
  value: string;
  subValue?: string;
}) {
  return (
    <div className="glass-card p-4 flex items-center gap-4">
      <div className="p-2.5 rounded-xl bg-sky-500/20 shrink-0">
        {icon}
      </div>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {subValue && <div className="text-xs text-sky-400/60 mt-0.5">{subValue}</div>}
      </div>
    </div>
  );
}

function windDescription(speed: number): string {
  if (speed < 0.5) return 'Calm';
  if (speed < 3.3) return 'Light breeze';
  if (speed < 7.9) return 'Moderate breeze';
  if (speed < 13.8) return 'Strong breeze';
  return 'Gale';
}

function visibilityLabel(metres: number): string {
  if (metres >= 10000) return 'Excellent';
  if (metres >= 5000) return 'Good';
  if (metres >= 1000) return 'Moderate';
  return 'Poor';
}

export default function WeatherStats({ weather }: Props) {
  const windDir = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][
    Math.round(weather.windDeg / 45) % 8
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 h-full">
      <StatCard
        icon={<Wind className="w-5 h-5 text-sky-400" />}
        label="Wind"
        value={`${(weather.windSpeed * 3.6).toFixed(1)} km/h`}
        subValue={`${windDir} · ${windDescription(weather.windSpeed)}`}
      />
      <StatCard
        icon={<Droplets className="w-5 h-5 text-blue-400" />}
        label="Humidity"
        value={`${weather.humidity}%`}
        subValue={weather.humidity > 70 ? 'High' : weather.humidity > 40 ? 'Comfortable' : 'Low'}
      />
      <StatCard
        icon={<Gauge className="w-5 h-5 text-purple-400" />}
        label="Pressure"
        value={`${weather.pressure} hPa`}
        subValue={weather.pressure > 1013 ? 'High pressure' : 'Low pressure'}
      />
      <StatCard
        icon={<Eye className="w-5 h-5 text-teal-400" />}
        label="Visibility"
        value={`${(weather.visibility / 1000).toFixed(1)} km`}
        subValue={visibilityLabel(weather.visibility)}
      />
      <StatCard
        icon={<Sun className="w-5 h-5 text-yellow-400" />}
        label="UV Index"
        value={weather.uvIndex.toString()}
        subValue={
          weather.uvIndex <= 2 ? 'Low' :
          weather.uvIndex <= 5 ? 'Moderate' :
          weather.uvIndex <= 7 ? 'High' : 'Very High'
        }
      />
      <StatCard
        icon={<Cloud className="w-5 h-5 text-gray-300" />}
        label="Cloud Cover"
        value={`${weather.cloudiness}%`}
        subValue={
          weather.cloudiness < 25 ? 'Clear' :
          weather.cloudiness < 50 ? 'Partly cloudy' :
          weather.cloudiness < 75 ? 'Mostly cloudy' : 'Overcast'
        }
      />
    </div>
  );
}

