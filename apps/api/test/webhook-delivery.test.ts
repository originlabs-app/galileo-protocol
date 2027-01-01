import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const lookup = vi.hoisted(() => vi.fn());
vi.mock("node:dns", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:dns")>();
  return { ...actual, lookup, default: { ...actual, lookup } };
});

import { config } from "../src/config.js";
import { deliverWebhook } from "../src/services/webhooks/delivery.js";
import {
  isPublicAddress,
  webhookUrlProblem,
} from "../src/services/webhooks/target.js";

const event = {
  id: "delivery-1",
  subscriptionId: "sub-1",
  eventType: "TRANSFERRED",
  payload: { productId: "prod-1" },
  attempts: 0,
  maxAttempts: 5,
  nextAttemptAt: new Date(),
  status: "pending" as const,
  createdAt: new Date(),
};

const subscription = (url: string) => ({
  id: "sub-1",
  brandId: "brand-1",
  url,
  secret: "secret",
  events: ["TRANSFERRED"],
  active: true,
  createdAt: new Date().toISOString(),
});

/** Make every name resolve to the given addresses. */
function resolveTo(...addresses: string[]) {
  lookup.mockImplementation((_host, _options, callback) =>
    callback(
      null,
      addresses.map((address) => ({
        address,
        family: address.includes(":") ? 6 : 4,
      })),
    ),
  );
}

describe("Webhook target", () => {
  it.each([
    "0.0.0.0",
    "10.1.2.3",
    "100.64.0.1",
    "127.0.0.1",
    "169.254.169.254",
    "172.16.0.1",
    "192.168.1.1",
    "224.0.0.1",
    "255.255.255.255",
    "::",
    "::1",
    "::ffff:127.0.0.1",
    "::ffff:a00:1",
    "64:ff9b::a00:1",
    "2002:7f00:1::",
    "fc00::1",
    "fd00:ec2::254",
    "fe80::1",
    "ff02::1",
    "not-an-ip",
  ])("refuses %s", (address) => {
    expect(isPublicAddress(address)).toBe(false);
  });

  it.each(["8.8.8.8", "172.32.0.1", "2606:4700:4700::1111"])(
    "accepts %s",
    (address) => {
      expect(isPublicAddress(address)).toBe(true);
    },
  );

  it.each([
    "http://example.com/hook",
    "ftp://example.com/hook",
    "https://localhost/hook",
    "https://localhost./hook",
    "https://api.localhost/hook",
    "https://db.internal/hook",
    "https://127.1/hook",
    "https://0x7f000001/hook",
    "https://2130706433/hook",
    "https://[::1]/hook",
    "https://[::ffff:169.254.169.254]/hook",
  ])("refuses %s", (url) => {
    expect(webhookUrlProblem(url)).not.toBeNull();
  });

  it("accepts a public https URL", () => {
    expect(webhookUrlProblem("https://example.com/hook?x=1")).toBeNull();
  });
});

describe("Webhook delivery", () => {
  let server: Server;
  let port: number;
  let requests: { url: string; headers: Record<string, unknown>; body: string }[];

  beforeEach(async () => {
    requests = [];
    lookup.mockReset();
    server = createServer((req, res) => {
      let body = "";
      req.on("data", (chunk) => (body += chunk));
      req.on("end", () => {
        requests.push({ url: req.url!, headers: req.headers, body });
        if (req.url === "/redirect") {
          res.writeHead(302, { location: "/hook" }).end();
        } else {
          res.writeHead(req.url === "/error" ? 500 : 204).end();
        }
      });
    });
    await new Promise<void>((resolve) =>
      server.listen(0, "127.0.0.1", resolve),
    );
    port = (server.address() as AddressInfo).port;
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    config.WEBHOOK_ALLOW_PRIVATE_TARGETS = false;
    config.NODE_ENV = "test";
    await new Promise((resolve) => server.close(resolve));
  });

  it("does not connect to a loopback URL stored before the check", async () => {
    const result = await deliverWebhook(
      event,
      subscription(`http://127.0.0.1:${port}/hook`),
    );

    expect(result.success).toBe(false);
    expect(requests).toHaveLength(0);
  });

  it("does not connect when a public name resolves to a private address", async () => {
    for (const addresses of [
      ["127.0.0.1"],
      ["::1"],
      ["93.184.216.34", "10.0.0.5"],
    ]) {
      resolveTo(...addresses);
      const result = await deliverWebhook(
        event,
        subscription(`https://hooks.example.com:${port}/hook`),
      );

      expect(result).toEqual({
        success: false,
        error: "Webhook host does not resolve to a public address",
      });
    }
    expect(requests).toHaveLength(0);
  });

  describe("with private targets allowed outside production", () => {
    beforeEach(() => {
      config.WEBHOOK_ALLOW_PRIVATE_TARGETS = true;
    });

    it("sends the signed payload", async () => {
      const result = await deliverWebhook(
        event,
        subscription(`http://127.0.0.1:${port}/hook`),
      );

      expect(result).toEqual({ success: true });
      expect(requests[0]!.body).toBe('{"productId":"prod-1"}');
      expect(requests[0]!.headers["x-galileo-event"]).toBe("TRANSFERRED");
      expect(requests[0]!.headers["x-galileo-signature"]).toMatch(
        /^[a-f0-9]{64}$/,
      );
    });

    it("reports an HTTP error and does not follow redirects", async () => {
      const send = (path: string) =>
        deliverWebhook(
          event,
          subscription(`http://127.0.0.1:${port}${path}`),
        );

      expect(await send("/error")).toEqual({
        success: false,
        error: "HTTP 500 Internal Server Error",
      });
      expect((await send("/redirect")).success).toBe(false);
      expect(requests.map((r) => r.url)).toEqual(["/error", "/redirect"]);
    });

    it("ignores the exception in production", async () => {
      config.NODE_ENV = "production";

      const result = await deliverWebhook(
        event,
        subscription(`http://127.0.0.1:${port}/hook`),
      );

      expect(result.success).toBe(false);
      expect(requests).toHaveLength(0);
    });
  });
});
