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