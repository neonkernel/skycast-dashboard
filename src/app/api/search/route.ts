import { NextRequest, NextResponse } from 'next/server';
import { searchCities } from '@/lib/weatherClient';
import { cacheGet, cacheSet } from '@/lib/redis';
import type { SearchResult } from '@/types/weather';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q')?.trim();

  if (!query || query.length < 2) {
    return NextResponse.json<SearchResult[]>([]);
  }

  // Sanitise: only allow alphanumeric + spaces + commas
  const safe = query.replace(/[^a-zA-Z0-9 ,]/g, '').slice(0, 50);
  const cacheKey = `search:${safe.toLowerCase()}`;

  const cached = await cacheGet<SearchResult[]>(cacheKey);
  if (cached) {
    return NextResponse.json<SearchResult[]>(cached);
  }

  try {
    const results = await searchCities(safe);
    await cacheSet(cacheKey, results, 3600); // search results cached for 1 hour
    return NextResponse.json<SearchResult[]>(results);
  } catch (err) {
    console.error('[API/search]', err);
    return NextResponse.json<SearchResult[]>([]);
  }
}
