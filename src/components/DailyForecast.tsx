'use client';

import { format, fromUnixTime } from 'date-fns';
import type { WeatherForecast, DailyForecast as DailyType } from '@/types/weather';

interface Props {
  forecast: WeatherForecast;
}

function PrecipBar({ pop }: { pop: number }) {
  const pct = Math.round(pop * 100);
  const color = pct > 60 ? 'bg-blue-400' : pct > 30 ? 'bg-blue-300/60' : 'bg-blue-300/30';

  return (
    <div className="flex items-center gap-2 w-full">
      <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-sky-300 w-8 text-right">{pct}%</span>
    </div>
  );
}

function DayRow({ day, isToday }: { day: DailyType; isToday: boolean }) {
  const condition = day.conditions[0];
  const iconUrl = `https://openweathermap.org/img/wn/${condition.icon}.png`;
  const dayLabel = isToday ? 'Today' : format(fromUnixTime(day.dt), 'EEE d MMM');

  return (
    <div
      className={`flex items-center gap-4 py-3 border-b border-white/5 last:border-0
                  hover:bg-white/5 transition-colors rounded-lg px-2 -mx-2`}
    >
      {/* Day name */}
      <div className="w-24 shrink-0">
        <div className={`text-sm font-medium ${isToday ? 'text-sky-300' : 'text-white'}`}>
          {dayLabel}
        </div>
        <div className="text-xs text-sky-400/60 mt-0.5 capitalize">
          {condition.description}
        </div>
      </div>

      {/* Icon */}
      <img src={iconUrl} alt={condition.description} width={36} height={36} className="shrink-0" />

      {/* Precip bar */}
      <div className="flex-1 hidden sm:block">
        <PrecipBar pop={day.pop} />
      </div>

      {/* Wind */}
      <div className="text-xs text-sky-300 w-16 hidden md:block">
        {(day.windSpeed * 3.6).toFixed(0)} km/h
      </div>

      {/* Temp range */}
      <div className="flex items-center gap-2 shrink-0 ml-auto">
        <span className="text-sky-300 text-sm">{Math.round(day.tempMin)}°</span>
        <div className="w-16 h-1.5 bg-gradient-to-r from-sky-300/30 to-orange-300/60 rounded-full hidden sm:block" />
        <span className="text-orange-300 text-sm font-medium">{Math.round(day.tempMax)}°</span>
      </div>
    </div>
  );
}

export default function DailyForecast({ forecast }: Props) {
  return (
    <div>
      {forecast.daily.map((day, i) => (
        <DayRow key={day.dt} day={day} isToday={i === 0} />
      ))}
    </div>
  );
}
