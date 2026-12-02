import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv();

export const limiters = {
  checkout: new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(10, "10 m"), prefix: "pd:checkout" }),
  promo: new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(20, "10 m"), prefix: "pd:promo" }),
  enquiry: new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(5, "1 h"), prefix: "pd:enquiry" }),
  login: new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(5, "10 m"), prefix: "pd:login" }),
};

export function getClientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
