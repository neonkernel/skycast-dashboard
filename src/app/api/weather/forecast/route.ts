import { NextRequest, NextResponse } from 'next/server';
import { fetchForecast } from '@/lib/weatherClient';
import { cacheGet, cacheSet } from '@/lib/redis';
import type { WeatherForecast, WeatherApiResponse } from '@/types/weather';

const IS_DEMO = process.env.DEMO_MODE === 'true' || !process.env.OPENWEATHER_API_KEY || process.env.OPENWEATHER_API_KEY === 'DEMO_MODE';

export async function GET(request: NextRequest) {
  const start = Date.now();
  const { searchParams } = new URL(request.url);

  const latStr = searchParams.get('lat');
  const lonStr = searchParams.get('lon');

  if (!latStr || !lonStr) {
    return NextResponse.json<WeatherApiResponse<null>>(
      { data: null, error: 'lat and lon query parameters are required', cached: false, latencyMs: 0 },
      { status: 400 }
    );
  }

  const lat = parseFloat(latStr);
  const lon = parseFloat(lonStr);

  if (isNaN(lat) || isNaN(lon)) {
    return NextResponse.json<WeatherApiResponse<null>>(
      { data: null, error: 'Invalid coordinates', cached: false, latencyMs: 0 },
      { status: 400 }
    );
  }

  const cacheKey = `forecast:${lat.toFixed(2)}:${lon.toFixed(2)}`;

  const cached = await cacheGet<WeatherForecast>(cacheKey);
  if (cached) {
    return NextResponse.json<WeatherApiResponse<WeatherForecast> & { demo: boolean }>({
      data: cached,
      error: null,
      cached: true,
      latencyMs: Date.now() - start,
      demo: IS_DEMO,
    });
  }

  try {
    // Forecasts are cached for 30 minutes — they change less frequently
    const data = await fetchForecast(lat, lon);
    await cacheSet(cacheKey, data, 1800);

    return NextResponse.json<WeatherApiResponse<WeatherForecast> & { demo: boolean }>({
      data,
      error: null,
      cached: false,
      latencyMs: Date.now() - start,
      demo: IS_DEMO,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    console.error('[API/forecast]', message);

    return NextResponse.json<WeatherApiResponse<null>>({
      data: null,
      error: message,
      cached: false,
      latencyMs: Date.now() - start,
    }, { status: 502 });
  }
}
