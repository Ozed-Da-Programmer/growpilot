import "server-only";
import { securityConfig } from "@/lib/config/env";

/**
 * Minimal in-memory sliding-window rate limiter, keyed by identifier
 * (e.g. `user:<id>` or `ip:<addr>`). Fine for a single Vercel region /
 * low-medium traffic; swap for a Redis/Upstash-backed limiter before
 * scaling to multiple regions or high traffic.
 */
const buckets = new Map<string, number[]>();

export function rateLimit(identifier: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const windowStart = now - securityConfig.rateLimitWindowMs;

  const timestamps = (buckets.get(identifier) ?? []).filter((t) => t > windowStart);
  timestamps.push(now);
  buckets.set(identifier, timestamps);

  const allowed = timestamps.length <= securityConfig.rateLimitMaxRequests;
  return { allowed, remaining: Math.max(0, securityConfig.rateLimitMaxRequests - timestamps.length) };
}
