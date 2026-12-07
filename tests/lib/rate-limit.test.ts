import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  redisInstances: [] as Array<{
    url: string;
    options: Record<string, unknown>;
    on: ReturnType<typeof vi.fn>;
  }>,
}));

vi.mock("ioredis", () => ({
  default: class RedisMock {
    on = vi.fn();

    constructor(
      public url: string,
      public options: Record<string, unknown>,
    ) {
      mocks.redisInstances.push({
        url,
        options,
        on: this.on,
      });
    }
  },
}));

const redisGlobal = globalThis as typeof globalThis & {
  rateLimitRedis?: Promise<unknown>;
  rateLimitRedisDownUntil?: number;
  newsletterRedis?: unknown;
};

describe("rate limit utilities", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    mocks.redisInstances.length = 0;
    delete redisGlobal.rateLimitRedis;
    delete redisGlobal.rateLimitRedisDownUntil;
    delete redisGlobal.newsletterRedis;
  });

  it("creates and reuses the newsletter Redis client", async () => {
    vi.stubEnv("REDIS_URL", "redis://newsletter.test:6379");
    const { getNewsletterRedis } = await import("@/lib/rate-limit");

    const first = getNewsletterRedis();
    const second = getNewsletterRedis();

    expect(first).toBe(second);
    expect(mocks.redisInstances).toHaveLength(1);
    expect(mocks.redisInstances[0]).toEqual(
      expect.objectContaining({
        url: "redis://newsletter.test:6379",
        options: {
          maxRetriesPerRequest: 1,
          enableOfflineQueue: false,
        },
      }),
    );
    expect(mocks.redisInstances[0].on).toHaveBeenCalledWith(
      "error",
      expect.any(Function),
    );
  });

  it("uses the in-memory fallback when Redis is not configured", async () => {
    vi.stubEnv("REDIS_URL", "");
    const {
      newsletterSubscriptionRateLimiter,
      postCreationRateLimiter,
      signInRateLimiter,
      signUpRateLimiter,
    } = await import("@/lib/rate-limit");

    const consume = async (
      limiter: typeof newsletterSubscriptionRateLimiter,
      key: string,
      allowed: number,
    ) => {
      for (let attempt = 0; attempt < allowed; attempt += 1) {
        await expect(limiter.limit(key)).resolves.toEqual({ success: true });
      }
      await expect(limiter.limit(key)).resolves.toEqual({ success: false });
    };

    await consume(postCreationRateLimiter, "post-test", 10);
    await consume(newsletterSubscriptionRateLimiter, "newsletter-test", 3);
    await consume(signInRateLimiter, "signin-test", 5);
    await consume(signUpRateLimiter, "signup-test", 10);
    expect(mocks.redisInstances).toHaveLength(0);
  });
});
