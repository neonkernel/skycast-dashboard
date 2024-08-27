import Redis from 'ioredis';

let client: Redis | null = null;

/**
 * Returns a singleton Redis client.
 * Falls back gracefully if Redis is unavailable (cache miss on every request).
 */
export function getRedisClient(): Redis | null {
  if (client) return client;

  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

  try {
    client = new Redis(redisUrl, {
      maxRetriesPerRequest: 1,
      connectTimeout: 2000,
      lazyConnect: true,
      enableOfflineQueue: false,
    });

    client.on('error', (err) => {
      // Log but don't crash — the app works without cache
      console.warn('[Redis] Connection error (cache disabled):', err.message);
      client = null;
    });

    client.on('connect', () => {
      console.info('[Redis] Connected to', redisUrl);
    });

    return client;
  } catch (err) {
    console.warn('[Redis] Failed to initialise client:', err);
    return null;
  }
}

/**
 * Get a JSON-parsed value from the cache.
 * Returns null on cache miss or error.
 */
export async function cacheGet<T>(key: string): Promise<T | null> {
  const redis = getRedisClient();
  if (!redis) return null;

  try {
    const raw = await redis.get(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch (err) {
    console.warn('[Redis] GET error for key', key, err);
    return null;
  }
}

/**
 * Store a value in the cache with a TTL.
 * @param key   Cache key
 * @param value Any JSON-serialisable value
 * @param ttl   Time-to-live in seconds (default: 300 = 5 min)
 */
export async function cacheSet(
  key: string,
  value: unknown,
  ttl: number = parseInt(process.env.CACHE_TTL || '300', 10)
): Promise<void> {
  const redis = getRedisClient();
  if (!redis) return;

  try {
    await redis.set(key, JSON.stringify(value), 'EX', ttl);
  } catch (err) {
    console.warn('[Redis] SET error for key', key, err);
  }
}

export async function cacheDel(key: string): Promise<void> {
  const redis = getRedisClient();
  if (!redis) return;

  try {
    await redis.del(key);
  } catch (err) {
    console.warn('[Redis] DEL error for key', key, err);
  }
}
