// Fixed-window rate limiter for AI / generation endpoints.
//
// Redis is optional: when a Redis client is available the limit is shared across
// instances via an atomic Lua INCR/EXPIRE script (unchanged behaviour). When Redis
// is null, errors, or times out, the limiter falls back to an in-memory fixed
// window (per instance) with the same key, window and maxRequests, so a Redis
// outage never turns into a 503 for users.

export interface RateLimitRedisClient {
  eval(script: string, numKeys: number, ...args: (string | number)[]): Promise<unknown>;
}

export interface AiRateLimiterOptions {
  /** Returns the current Redis client, or null/undefined when Redis is not configured. */
  getRedis: () => RateLimitRedisClient | null | undefined;
  windowSeconds?: number;
  redisTimeoutMs?: number;
  /** Clock override for tests. */
  now?: () => number;
  /** Called when Redis is unavailable or fails; the request still goes through the in-memory limiter. */
  onRedisError?: (operation: 'redis_rate_limit_unavailable' | 'redis_rate_limit_error', err: unknown) => void;
}

export interface AiRateLimitResult {
  allowed: boolean;
  source: 'redis' | 'memory';
  count: number;
}

const RATE_LIMIT_LUA_SCRIPT = `
      local current = redis.call('INCR', KEYS[1])
      if current == 1 then
          redis.call('EXPIRE', KEYS[1], ARGV[1])
      end
      return current
    `;

export function createAiRateLimiter(options: AiRateLimiterOptions) {
  const windowSeconds = options.windowSeconds ?? 60;
  const windowMs = windowSeconds * 1000;
  const redisTimeoutMs = options.redisTimeoutMs ?? 2000;
  const now = options.now ?? Date.now;

  const memoryStore = new Map<string, { count: number; resetAt: number }>();
  let nextSweepAt = 0;
  let loggedRedisMissing = false;

  // Drop expired windows. Runs at most once per window, so cost stays O(active keys)
  // per minute and the Map never grows past the number of identifiers seen in one window.
  function sweepExpired(at: number) {
    if (at < nextSweepAt) return;
    for (const [key, entry] of memoryStore) {
      if (entry.resetAt <= at) memoryStore.delete(key);
    }
    nextSweepAt = at + windowMs;
  }

  function checkInMemory(key: string, maxRequests: number): AiRateLimitResult {
    const at = now();
    sweepExpired(at);

    let entry = memoryStore.get(key);
    if (!entry || entry.resetAt <= at) {
      entry = { count: 0, resetAt: at + windowMs };
      memoryStore.set(key, entry);
    }
    entry.count += 1;
    return { allowed: entry.count <= maxRequests, source: 'memory', count: entry.count };
  }

  async function check(identifier: string, maxRequests: number): Promise<AiRateLimitResult> {
    const key = `ratelimit:ai:${identifier}`;
    const redis = options.getRedis();

    if (!redis) {
      if (!loggedRedisMissing) {
        loggedRedisMissing = true;
        options.onRedisError?.('redis_rate_limit_unavailable', new Error('Redis client is null; using in-memory AI rate limit'));
      }
      return checkInMemory(key, maxRequests);
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const result = await Promise.race([
        redis.eval(RATE_LIMIT_LUA_SCRIPT, 1, key, windowSeconds),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('Redis operation timeout')), redisTimeoutMs);
        }),
      ]);
      const currentCount = Number(result) || 1;
      return { allowed: currentCount <= maxRequests, source: 'redis', count: currentCount };
    } catch (err) {
      options.onRedisError?.('redis_rate_limit_error', err);
      return checkInMemory(key, maxRequests);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  return { check, memoryStore };
}
