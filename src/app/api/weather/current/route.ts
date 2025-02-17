import { NextRequest, NextResponse } from 'next/server';
import { fetchCurrentWeather } from '@/lib/weatherClient';
import { cacheGet, cacheSet } from '@/lib/redis';
import type { CurrentWeather, WeatherApiResponse } from '@/types/weather';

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

  if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return NextResponse.json<WeatherApiResponse<null>>(
      { data: null, error: 'Invalid coordinates', cached: false, latencyMs: 0 },
      { status: 400 }
    );
  }

  // Round to 2 decimal places for cache key stability
  const cacheKey = `current:${lat.toFixed(2)}:${lon.toFixed(2)}`;

  // Try cache first
  const cached = await cacheGet<CurrentWeather>(cacheKey);
  if (cached) {
    return NextResponse.json<WeatherApiResponse<CurrentWeather> & { demo: boolean }>({
      data: cached,
      error: null,
      cached: true,
      latencyMs: Date.now() - start,
      demo: IS_DEMO,
    });
  }

  try {
    const weather = await fetchCurrentWeather(lat, lon);
    await cacheSet(cacheKey, weather);

    return NextResponse.json<WeatherApiResponse<CurrentWeather> & { demo: boolean }>({
      data: weather,
      error: null,
      cached: false,
      latencyMs: Date.now() - start,
      demo: IS_DEMO,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    console.error('[API/current]', message);

    return NextResponse.json<WeatherApiResponse<null>>({
      data: null,
      error: message,
      cached: false,
      latencyMs: Date.now() - start,
    }, { status: 502 });
  }
}
