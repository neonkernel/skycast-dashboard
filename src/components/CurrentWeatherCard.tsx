'use client';

import { useMemo } from 'react';
import Image from 'next/image';
import { format, fromUnixTime } from 'date-fns';
import { Sunrise, Sunset, MapPin } from 'lucide-react';
import type { CurrentWeather } from '@/types/weather';

interface Props {
  weather: CurrentWeather;
}

function windDirection(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
}

export default function CurrentWeatherCard({ weather }: Props) {
  const condition = weather.conditions[0];
  const iconUrl = `https://openweathermap.org/img/wn/${condition.icon}@2x.png`;

  const sunriseStr = useMemo(
    () => format(fromUnixTime(weather.sunrise), 'h:mm a'),
    [weather.sunrise]
  );
  const sunsetStr = useMemo(
    () => format(fromUnixTime(weather.sunset), 'h:mm a'),
    [weather.sunset]
  );

  return (
    <div className="glass-card p-6 h-full flex flex-col justify-between">
      {/* Location */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-sky-300 text-sm mb-1">
            <MapPin className="w-3.5 h-3.5" />
            <span>{weather.city}, {weather.country}</span>
          </div>
          <p className="text-xs text-sky-400/60">
            {weather.coordinates.lat.toFixed(2)}°N, {Math.abs(weather.coordinates.lon).toFixed(2)}°W
          </p>
        </div>
        <span className="badge bg-sky-500/20 text-sky-300 text-xs">
          {condition.main}
        </span>
      </div>

      {/* Temperature + icon */}
      <div className="flex items-center justify-between my-4">
        <div>
          <div className="text-6xl font-light tracking-tight">
            {Math.round(weather.temperature)}°
          </div>
          <div className="text-sky-300 text-sm mt-1 capitalize">
            {condition.description}
          </div>
          <div className="text-sky-400/70 text-xs mt-0.5">
            Feels like {Math.round(weather.feelsLike)}°C
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={iconUrl}
          alt={condition.description}
          width={80}
          height={80}
          className="drop-shadow-lg"
        />
      </div>

      {/* High / Low */}
      <div className="flex gap-4 text-sm">
        <span className="text-red-300">↑ {Math.round(weather.tempMax)}°</span>
        <span className="text-sky-300">↓ {Math.round(weather.tempMin)}°</span>
      </div>

      {/* Sunrise / Sunset */}
      <div className="mt-4 pt-4 border-t border-white/10 flex justify-between text-xs text-sky-300">
        <div className="flex items-center gap-1.5">
          <Sunrise className="w-4 h-4 text-yellow-400" />
          <div>
            <div className="text-sky-400/60">Sunrise</div>
            <div>{sunriseStr}</div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Sunset className="w-4 h-4 text-orange-400" />
          <div>
            <div className="text-sky-400/60">Sunset</div>
            <div>{sunsetStr}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

