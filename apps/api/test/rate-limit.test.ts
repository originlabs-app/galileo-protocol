import { afterEach, describe, expect, it, vi } from "vitest";
import type { FastifyInstance } from "fastify";

const ORIGINAL_ENV = process.env;
const CSRF = { "x-galileo-client": "test" };

describe("Rate limiting", () => {
  let app: FastifyInstance | null = null;

  afterEach(async () => {
    await app?.close();
    app = null;
    process.env = ORIGINAL_ENV;
    vi.resetModules();
  });

  /** The plugin is off in the test environment, so the app runs as development. */
  async function startApp(env: Record<string, string> = {}) {
    vi.resetModules();
    process.env = {
      ...ORIGINAL_ENV,
      NODE_ENV: "development",
      LOG_LEVEL: "fatal",
      ...env,
    };
    const { buildApp } = await import("../src/server.js");
    app = await buildApp();
    await app.ready();
    return app;
  }

  async function countAllowed(
    send: (attempt: number) => Promise<{ statusCode: number }>,
    attempts: number,
  ) {
    let allowed = 0;
    for (let i = 0; i < attempts; i++) {
      if ((await send(i)).statusCode !== 429) allowed++;
    }
    return allowed;
  }

  it.each([
    ["POST", "/auth/login", 5],
    ["POST", "/auth/register", 5],
    ["POST", "/auth/siwe/verify", 5],
    ["POST", "/auth/refresh", 10],
    ["GET", "/auth/siwe/nonce", 10],
  ] as const)("limits %s %s to %i per minute", async (method, url, max) => {
    const server = await startApp();

    // Both mounts of a route share one counter.
    const allowed = await countAllowed(
      (i) =>
        server.inject({
          method,
          url: i % 2 ? `/api/v1${url}` : url,
          headers: CSRF,
          ...(method === "POST" ? { payload: {} } : {}),
        }),
      max + 3,
    );

    expect(allowed).toBe(max);
  });

  it("answers 429 with the API error format", async () => {
    const server = await startApp();
    const login = () =>
      server.inject({ method: "POST", url: "/auth/login", payload: {} });
    await countAllowed(login, 5);

    const res = await login();

    expect(res.statusCode).toBe(429);
    expect(res.headers["retry-after"]).toBeDefined();
    expect(res.json()).toMatchObject({
      success: false,
      error: { code: "RATE_LIMIT" },
    });
  });

  it("raises the global quota for a valid access token only", async () => {
    const server = await startApp();
    const limitFor = async (token?: string) => {
      const res = await server.inject({
        method: "GET",
        url: "/health/live",
        headers: token ? { cookie: `galileo_at=${token}` } : {},
      });
      return Number(res.headers["x-ratelimit-limit"]);
    };
    const token = server.jwt.sign({
      sub: "user-1",
      role: "VIEWER",
      brandId: null,
    });

    expect(await limitFor()).toBe(30);
    expect(await limitFor("forged")).toBe(30);
    expect(await limitFor(token)).toBe(100);
  });

  describe("client address", () => {
    const login = (server: FastifyInstance, forwardedFor: string) =>
      server.inject({
        method: "POST",
        url: "/auth/login",
        headers: { "x-forwarded-for": forwardedFor },
        payload: {},
      });

    it("ignores X-Forwarded-For when no proxy is declared", async () => {
      const server = await startApp();
      const allowed = await countAllowed(
        (i) => login(server, `203.0.113.${i}`),
        8,
      );
      expect(allowed).toBe(5);
    });

    it("separates clients behind a proxy and ignores what they prepend", async () => {
      const server = await startApp({ TRUST_PROXY_HOPS: "1" });

      const forged = await countAllowed(
        (i) => login(server, `203.0.113.${i}, 198.51.100.1`),
        8,
      );
      expect(forged).toBe(5);

      const other = await login(server, "198.51.100.2");
      expect(other.statusCode).not.toBe(429);
    });
  });
});
