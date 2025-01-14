import { NextResponse } from 'next/server';
import { getRedisClient } from '@/lib/redis';

export async function GET() {
  const redis = getRedisClient();
  let redisStatus = 'unavailable';

  if (redis) {
    try {
      await redis.ping();
      redisStatus = 'ok';
    } catch {
      redisStatus = 'error';
    }
  }

  return NextResponse.json({
    status: 'ok',
    service: 'skycast-dashboard',
    version: '1.0.0',
    redis: redisStatus,
    timestamp: new Date().toISOString(),
  });
}
