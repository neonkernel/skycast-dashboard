'use client';

import { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { format, fromUnixTime } from 'date-fns';
import type { WeatherForecast } from '@/types/weather';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface Props {
  forecast: WeatherForecast;
}

export default function HourlyChart({ forecast }: Props) {
  // Show next 24 hours
  const slice = forecast.hourly.slice(0, 24);

  const labels = useMemo(
    () => slice.map((h) => format(fromUnixTime(h.dt), 'ha')),
    [slice]
  );

  const temps = slice.map((h) => Math.round(h.temperature));
  const pops  = slice.map((h) => Math.round(h.pop * 100));

  const data = {
    labels,
    datasets: [
      {
        label: 'Temperature (°C)',
        data: temps,
        borderColor: 'rgba(96, 165, 250, 1)',
        backgroundColor: 'rgba(96, 165, 250, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointHoverRadius: 6,
        pointBackgroundColor: 'rgba(96, 165, 250, 1)',
        yAxisID: 'y',
      },
      {
        label: 'Precip. chance (%)',
        data: pops,
        borderColor: 'rgba(147, 197, 253, 0.6)',
        backgroundColor: 'rgba(59, 130, 246, 0.15)',
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        borderDash: [4, 4],
        yAxisID: 'y1',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: {
        labels: { color: 'rgba(255,255,255,0.7)', font: { size: 12 } },
      },
      tooltip: {
        backgroundColor: 'rgba(12,31,63,0.95)',
        borderColor: 'rgba(96,165,250,0.3)',
        borderWidth: 1,
        titleColor: '#93c5fd',
        bodyColor: '#fff',
        callbacks: {
          label: (ctx: { dataset: { label?: string }; parsed: { y: number } }) => {
            if (ctx.dataset.label?.includes('Temp')) return `  ${ctx.parsed.y}°C`;
            return `  ${ctx.parsed.y}% chance of rain`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.05)' },
        ticks: { color: 'rgba(255,255,255,0.5)', font: { size: 11 } },
      },
      y: {
        type: 'linear' as const,
        position: 'left' as const,
        grid: { color: 'rgba(255,255,255,0.05)' },
        ticks: {
          color: 'rgba(255,255,255,0.5)',
          font: { size: 11 },
          callback: (v: string | number) => `${v}°`,
        },
      },
      y1: {
        type: 'linear' as const,
        position: 'right' as const,
        min: 0,
        max: 100,
        grid: { drawOnChartArea: false },
        ticks: {
          color: 'rgba(147,197,253,0.5)',
          font: { size: 11 },
          callback: (v: string | number) => `${v}%`,
        },
      },
    },
  };

  return (
    <div style={{ height: 240 }}>
      <Line data={data} options={options} />
    </div>
  );
}
