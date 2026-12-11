import { describe, expect, it, vi } from 'vitest';
import { createAiRateLimiter, type RateLimitRedisClient } from './aiRateLimit';

function clock(start = 1_000_000) {
  let t = start;
  return { now: () => t, advance: (ms: number) => { t += ms; } };
}

describe('AI rate limiter — Redis null', () => {
  it('allows up to maxRequests, then blocks (429 path), without touching Redis', async () => {
    const c = clock();
    const onRedisError = vi.fn();
    const limiter = createAiRateLimiter({ getRedis: () => null, now: c.now, onRedisError });

    for (let i = 0; i < 3; i++) {
      const r = await limiter.check('user:a', 3);
      expect(r).toMatchObject({ allowed: true, source: 'memory', count: i + 1 });
    }
    expect(await limiter.check('user:a', 3)).toMatchObject({ allowed: false, source: 'memory', count: 4 });

    // Other identifiers have their own window.
    expect((await limiter.check('ip_hash:b', 3)).allowed).toBe(true);
    // Missing Redis is logged once, not on every request.
    expect(onRedisError).toHaveBeenCalledTimes(1);
    expect(onRedisError).toHaveBeenCalledWith('redis_rate_limit_unavailable', expect.any(Error));
  });

  it('resets after the 60s window and removes expired entries from the Map', async () => {
    const c = clock();
    const limiter = createAiRateLimiter({ getRedis: () => null, now: c.now });

    await limiter.check('user:a', 1);
    await limiter.check('user:b', 1);
    expect((await limiter.check('user:a', 1)).allowed).toBe(false);
    expect(limiter.memoryStore.size).toBe(2);

    c.advance(60_000);
    expect(await limiter.check('user:a', 1)).toMatchObject({ allowed: true, count: 1 });
    // user:b expired and was swept; only the fresh user:a window remains.
    expect(limiter.memoryStore.has('ratelimit:ai:user:b')).toBe(false);
    expect(limiter.memoryStore.size).toBe(1);
  });
});

describe('AI rate limiter — Redis error / timeout', () => {
  it('falls back to in-memory limiting when Redis eval rejects', async () => {
    const c = clock();
    const onRedisError = vi.fn();
    const redis: RateLimitRedisClient = { eval: vi.fn().mockRejectedValue(new Error('ECONNREFUSED')) };
    const limiter = createAiRateLimiter({ getRedis: () => redis, now: c.now, onRedisError });

    expect(await limiter.check('user:a', 2)).toMatchObject({ allowed: true, source: 'memory', count: 1 });
    expect(await limiter.check('user:a', 2)).toMatchObject({ allowed: true, source: 'memory', count: 2 });
    expect(await limiter.check('user:a', 2)).toMatchObject({ allowed: false, source: 'memory', count: 3 });
    expect(onRedisError).toHaveBeenCalledWith('redis_rate_limit_error', expect.any(Error));
  });

  it('falls back to in-memory limiting when Redis times out', async () => {
    const redis: RateLimitRedisClient = { eval: () => new Promise(() => {}) };
    const onRedisError = vi.fn();
    const limiter = createAiRateLimiter({ getRedis: () => redis, redisTimeoutMs: 10, onRedisError });

    expect(await limiter.check('user:a', 1)).toMatchObject({ allowed: true, source: 'memory' });
    expect(await limiter.check('user:a', 1)).toMatchObject({ allowed: false, source: 'memory' });
    expect(onRedisError.mock.calls[0][1]).toMatchObject({ message: 'Redis operation timeout' });
  });
});

describe('AI rate limiter — Redis available', () => {
  it('uses the Redis counter with the same key and window as before', async () => {
    let count = 0;
    const evalFn = vi.fn(async () => ++count);
    const limiter = createAiRateLimiter({ getRedis: () => ({ eval: evalFn }) });

    expect(await limiter.check('user:a', 2)).toEqual({ allowed: true, source: 'redis', count: 1 });
    expect(await limiter.check('user:a', 2)).toEqual({ allowed: true, source: 'redis', count: 2 });
    expect(await limiter.check('user:a', 2)).toEqual({ allowed: false, source: 'redis', count: 3 });
    expect(evalFn).toHaveBeenCalledWith(expect.stringContaining('INCR'), 1, 'ratelimit:ai:user:a', 60);
    expect(limiter.memoryStore.size).toBe(0);
  });
});
