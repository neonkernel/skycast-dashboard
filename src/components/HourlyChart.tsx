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