import fp from "fastify-plugin";
import rateLimit from "@fastify/rate-limit";
import type {
  FastifyInstance,
  FastifyRequest,
  onRequestAsyncHookHandler,
} from "fastify";
import { config } from "../config.js";
import { ACCESS_COOKIE_NAME } from "../utils/cookies.js";

/** Prefix of the versioned mount, which shares its counters with the original. */
const VERSION_PREFIX = "/api/v1";

/**
 * Rate-limiting plugin for the Galileo Protocol API.
 *
 * Requests are counted per client IP (see TRUST_PROXY_HOPS). Global defaults:
 *   - Requests with a valid access token: 100 req/min
 *   - Other requests: 30 req/min
 * ROUTE_LIMITS replace the global limit on sensitive routes, whatever the token.
 *
 * Storage: uses the default in-memory store (suitable for single-instance).
 * For multi-instance deployments, switch to a Redis-backed store:
 *
 *   import Redis from "ioredis";
 *   const redis = new Redis(process.env.REDIS_URL);
 *   // then pass `redis` to the plugin options
 */

/** Requests allowed per minute, by route URL without the version prefix. */
const ROUTE_LIMITS: Record<string, number> = {
  "/auth/login": 5,
  "/auth/register": 5,
  "/auth/siwe/verify": 5,
  "/auth/siwe/nonce": 10,
  "/auth/refresh": 10,
  "/01/:gtin/21/:serial": 60,
};

export default fp(async (fastify: FastifyInstance) => {
  // Disable rate limiting in test environment to avoid interfering with test suites
  if (
    config.NODE_ENV === "test" ||
    process.env.NODE_ENV === "test" ||
    process.env.GALILEO_DISABLE_RATE_LIMIT === "true"
  ) {
    return;
  }

  // Registered before the plugin, whose own onRoute hook reads `config.rateLimit`.
  const limiters = new Map<string, onRequestAsyncHookHandler>();
  fastify.addHook("onRoute", (routeOptions) => {
    const url = routeOptions.url.startsWith(`${VERSION_PREFIX}/`)
      ? routeOptions.url.slice(VERSION_PREFIX.length)
      : routeOptions.url;
    const max = ROUTE_LIMITS[url];
    if (max === undefined) return;

    // One limiter per URL, so that both mounts count together.
    const limiter =
      limiters.get(url) ?? fastify.rateLimit({ max, timeWindow: "1 minute" });
    limiters.set(url, limiter);

    routeOptions.config = { ...routeOptions.config, rateLimit: false };
    routeOptions.onRequest = [limiter, ...[routeOptions.onRequest ?? []].flat()];
  });

  const hasValidAccessToken = (request: FastifyRequest) => {
    const token = request.cookies[ACCESS_COOKIE_NAME];
    if (!token) return false;
    try {
      fastify.jwt.verify(token);
      return true;
    } catch {
      return false;
    }
  };

  await fastify.register(rateLimit, {
    global: true,
    max: (request) => (hasValidAccessToken(request) ? 100 : 30),
    timeWindow: "1 minute",
    addHeaders: {
      "x-ratelimit-limit": true,
      "x-ratelimit-remaining": true,
      "x-ratelimit-reset": true,
      "retry-after": true,
    },
    addHeadersOnExceeding: {
      "x-ratelimit-limit": true,
      "x-ratelimit-remaining": true,
      "x-ratelimit-reset": true,
    },
    errorResponseBuilder: (_request, context) => ({
      statusCode: context.statusCode,
      success: false,
      error: {
        code: "RATE_LIMIT",
        message: "Too many requests, please try again later",
      },
    }),
  });
});
