import Redis from 'ioredis'

let redis: Redis | null = null

export function getRedisClient(): Redis {
  if (!redis) {
    redis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379')
  }
  return redis
}

/** Cache a value with TTL in seconds */
export async function cacheSet(key: string, value: unknown, ttlSeconds = 60): Promise<void> {
  const client = getRedisClient()
  await client.setex(key, ttlSeconds, JSON.stringify(value))
}

/** Retrieve a cached value */
export async function cacheGet<T>(key: string): Promise<T | null> {
  const client = getRedisClient()
  const raw = await client.get(key)
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

/** Retrieve multiple cached values in a single Redis round-trip */
export async function cacheGetMany<T>(keys: string[]): Promise<(T | null)[]> {
  if (keys.length === 0) return []
  const client = getRedisClient()
  const raws = await client.mget(...keys)
  return raws.map((raw) => {
    if (!raw) return null
    try {
      return JSON.parse(raw) as T
    } catch {
      return null
    }
  })
}

/** Delete a cached value */
export async function cacheDel(key: string): Promise<void> {
  const client = getRedisClient()
  await client.del(key)
}

export const SERVER_STATUS_TTL = 60 // seconds
export const SERVER_STATUS_KEY = (id: string) => `server:status:${id}`
export const SERVERS_LIST_KEY = 'servers:list'
