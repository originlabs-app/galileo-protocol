import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
  vi,
} from "vitest";
import { buildApp } from "../src/server.js";
import type { FastifyInstance } from "fastify";
import { parseCookies, cleanDb } from "./helpers.js";
import { EventType } from "@galileo/shared";

const VALID_GTIN = "4006381333931";

describe("GDPR endpoints", () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  // ─── Data Export (GET /auth/me/data) ──────────────────────

  describe("GET /auth/me/data", () => {
    beforeEach(async () => {
      await cleanDb(app.prisma);
    });

    it("returns 200 with complete user data export", async () => {
      // Register user
      const registerRes = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: {
          email: "export@test.com",
          password: "password123",
        },
      });
      expect(registerRes.statusCode).toBe(201);
      const userId = registerRes.json().data.user.id;
      const cookies = parseCookies(registerRes);

      // Create brand and assign to user
      const brand = await app.prisma.brand.create({
        data: {
          name: "Export Brand",
          slug: "export-brand-gdpr",
          did: "did:galileo:brand:export-brand-gdpr",
        },
      });
      await app.prisma.user.update({
        where: { id: userId },
        data: { brandId: brand.id },
      });

      const response = await app.inject({
        method: "GET",
        url: "/auth/me/data",
        headers: {
          cookie: `galileo_at=${cookies.galileo_at}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = response.json();
      expect(body.success).toBe(true);
      expect(body.data.exportedAt).toBeDefined();
      expect(body.data.user).toBeDefined();
      expect(body.data.user.email).toBe("export@test.com");
      expect(body.data.brand).toBeDefined();
      expect(body.data.brand.name).toBe("Export Brand");
      expect(body.data.products).toBeDefined();
      expect(body.data.events).toBeDefined();
    });

    it("does NOT include passwordHash or refreshToken in export", async () => {
      const registerRes = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: {
          email: "nopii@test.com",
          password: "password123",
        },
      });
      const cookies = parseCookies(registerRes);

      const response = await app.inject({
        method: "GET",
        url: "/auth/me/data",
        headers: {
          cookie: `galileo_at=${cookies.galileo_at}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = response.json();
      expect(body.data.user.passwordHash).toBeUndefined();
      expect(body.data.user.refreshToken).toBeUndefined();
    });

    it("returns brand: null and products: [] for user without brand", async () => {
      const registerRes = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: {
          email: "nobrand@test.com",
          password: "password123",
        },
      });
      const cookies = parseCookies(registerRes);

      const response = await app.inject({
        method: "GET",
        url: "/auth/me/data",
        headers: {
          cookie: `galileo_at=${cookies.galileo_at}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = response.json();
      expect(body.data.brand).toBeNull();
      expect(body.data.products).toEqual([]);
    });

    it("includes products when user's brand has products", async () => {
      // Register user
      const registerRes = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: {
          email: "withproducts@test.com",
          password: "password123",
        },
      });
      const userId = registerRes.json().data.user.id;

      // Create brand and assign to user as BRAND_ADMIN
      const brand = await app.prisma.brand.create({
        data: {
          name: "Products Brand",
          slug: "products-brand-gdpr",
          did: "did:galileo:brand:products-brand-gdpr",
        },
      });
      await app.prisma.user.update({
        where: { id: userId },
        data: { brandId: brand.id, role: "BRAND_ADMIN" },
      });

      // Re-login to get updated token
      const loginRes = await app.inject({
        method: "POST",
        url: "/auth/login",
        payload: {
          email: "withproducts@test.com",
          password: "password123",
        },
      });
      const loginCookies = parseCookies(loginRes);

      // Create a product
      await app.inject({
        method: "POST",
        url: "/products",
        headers: {
          cookie: `galileo_at=${loginCookies.galileo_at}`,
          "x-galileo-client": "1",
        },
        payload: {
          gtin: VALID_GTIN,
          serialNumber: "SN-EXPORT-001",
          name: "Export Test Product",
          category: "Watches",
        },
      });

      const response = await app.inject({
        method: "GET",
        url: "/auth/me/data",
        headers: {
          cookie: `galileo_at=${loginCookies.galileo_at}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = response.json();
      expect(body.data.products.length).toBe(1);
      expect(body.data.products[0].name).toBe("Export Test Product");
    });

    it("includes events performed by user", async () => {
      // Register user
      const registerRes = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: {
          email: "withevents@test.com",
          password: "password123",
        },
      });
      const userId = registerRes.json().data.user.id;

      // Create brand and assign to user as BRAND_ADMIN
      const brand = await app.prisma.brand.create({
        data: {
          name: "Events Brand",
          slug: "events-brand-gdpr",
          did: "did:galileo:brand:events-brand-gdpr",
        },
      });
      await app.prisma.user.update({
        where: { id: userId },
        data: { brandId: brand.id, role: "BRAND_ADMIN" },
      });

      const loginRes = await app.inject({
        method: "POST",
        url: "/auth/login",
        payload: {
          email: "withevents@test.com",
          password: "password123",
        },
      });
      const loginCookies = parseCookies(loginRes);

      // Create a product (generates a CREATED event)
      await app.inject({
        method: "POST",
        url: "/products",
        headers: {
          cookie: `galileo_at=${loginCookies.galileo_at}`,
          "x-galileo-client": "1",
        },
        payload: {
          gtin: VALID_GTIN,
          serialNumber: "SN-EVENT-001",
          name: "Event Test Product",
          category: "Watches",
        },
      });

      const response = await app.inject({
        method: "GET",
        url: "/auth/me/data",
        headers: {
          cookie: `galileo_at=${loginCookies.galileo_at}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = response.json();
      expect(body.data.events.length).toBeGreaterThanOrEqual(1);
      expect(
        body.data.events.some(
          (e: { type: string }) => e.type === EventType.CREATED,
        ),
      ).toBe(true);
    });

    it("returns 401 without auth cookie", async () => {
      const response = await app.inject({
        method: "GET",
        url: "/auth/me/data",
      });

      expect(response.statusCode).toBe(401);
      const body = response.json();
      expect(body.success).toBe(false);
    });
  });

  // ─── Data Erasure (DELETE /auth/me/data) ──────────────────

  describe("DELETE /auth/me/data", () => {
    beforeEach(async () => {
      await cleanDb(app.prisma);
    });

    it("returns 200 and deletes user record from database", async () => {
      const registerRes = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: {
          email: "erasure@test.com",
          password: "password123",
        },
      });
      const cookies = parseCookies(registerRes);
      const userId = registerRes.json().data.user.id;

      const response = await app.inject({
        method: "DELETE",
        url: "/auth/me/data",
        headers: {
          cookie: `galileo_at=${cookies.galileo_at}`,
          "x-galileo-client": "1",
        },
        payload: { confirm: "DELETE_MY_ACCOUNT" },
      });

      expect(response.statusCode).toBe(200);
      const body = response.json();
      expect(body.success).toBe(true);
      expect(body.data.message).toBe("All personal data has been deleted");
      expect(body.data.deletedAt).toBeDefined();

      // Verify user is gone from DB
      const deletedUser = await app.prisma.user.findUnique({
        where: { id: userId },
      });
      expect(deletedUser).toBeNull();
    });

    it("anonymizes events by setting performedBy to null", async () => {
      // Register user
      const registerRes = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: {
          email: "anon-events@test.com",
          password: "password123",
        },
      });
      const userId = registerRes.json().data.user.id;

      // Create brand and assign to user as BRAND_ADMIN
      const brand = await app.prisma.brand.create({
        data: {
          name: "Anon Brand",
          slug: "anon-brand-gdpr",
          did: "did:galileo:brand:anon-brand-gdpr",
        },
      });
      await app.prisma.user.update({
        where: { id: userId },
        data: { brandId: brand.id, role: "BRAND_ADMIN" },
      });

      const loginRes = await app.inject({
        method: "POST",
        url: "/auth/login",
        payload: {
          email: "anon-events@test.com",
          password: "password123",
        },
      });
      const loginCookies = parseCookies(loginRes);

      // Create a product to generate events
      const createRes = await app.inject({
        method: "POST",
        url: "/products",
        headers: {
          cookie: `galileo_at=${loginCookies.galileo_at}`,
          "x-galileo-client": "1",
        },
        payload: {
          gtin: VALID_GTIN,
          serialNumber: "SN-ANON-001",
          name: "Anon Product",
          category: "Watches",
        },
      });
      const productId = createRes.json().data.product.id;

      // Verify events exist with performedBy set
      const eventsBefore = await app.prisma.productEvent.findMany({
        where: { performedBy: userId },
      });
      expect(eventsBefore.length).toBeGreaterThanOrEqual(1);

      // Delete user data
      await app.inject({
        method: "DELETE",
        url: "/auth/me/data",
        headers: {
          cookie: `galileo_at=${loginCookies.galileo_at}`,
          "x-galileo-client": "1",
        },
        payload: { confirm: "DELETE_MY_ACCOUNT" },
      });

      // Verify events still exist but performedBy is null
      const eventsAfter = await app.prisma.productEvent.findMany({
        where: { productId },
      });
      expect(eventsAfter.length).toBeGreaterThanOrEqual(1);
      for (const event of eventsAfter) {
        expect(event.performedBy).toBeNull();
      }
    });

    it("removes the user's identifier, IP and e-mail from the audit log", async () => {
      const email = "audit-erasure@test.com";
      const actions = () =>
        app.prisma.auditLog.findMany({ orderBy: { createdAt: "asc" } });

      const registerRes = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: { email, password: "password123" },
      });
      const cookie = `galileo_at=${parseCookies(registerRes).galileo_at}`;
      const userId = registerRes.json().data.user.id;
      await app.inject({
        method: "POST",
        url: "/api/v1/auth/login",
        payload: { email, password: "password123" },
      });

      // Entries written by another actor and by versions that kept the message
      await app.prisma.auditLog.createMany({
        data: [
          {
            actor: userId,
            action: "POST /auth/link-wallet",
            resource: "auth",
            metadata: {
              body: { address: "0xabc", message: `Link wallet: ${email}` },
            },
            ip: "198.51.100.7",
          },
          {
            actor: userId,
            action: "POST /products",
            resource: "product",
            metadata: { statusCode: 201 },
            ip: "198.51.100.7",
          },
          {
            actor: "someone-else",
            action: "PATCH /products/:id",
            resource: "product",
            metadata: { body: { description: email.toUpperCase() } },
            ip: "198.51.100.8",
          },
        ],
      });
      await vi.waitFor(async () => expect(await actions()).toHaveLength(5));

      const response = await app.inject({
        method: "DELETE",
        url: "/auth/me/data",
        headers: { cookie, "x-galileo-client": "1" },
        payload: { confirm: "DELETE_MY_ACCOUNT" },
      });
      expect(response.statusCode).toBe(200);

      // The erasure request itself is audited after the response
      await vi.waitFor(async () => expect(await actions()).toHaveLength(6));
      const entries = await actions();
      const others = entries.filter((e) => e.actor === "someone-else");
      expect(others).toHaveLength(1);
      expect(others[0]!.ip).toBe("198.51.100.8");
      for (const entry of entries.filter((e) => e.actor !== "someone-else")) {
        expect(entry.actor).toBeNull();
        expect(entry.ip).toBeNull();
      }
      const dump = JSON.stringify(entries).toLowerCase();
      expect(dump).not.toContain(email);
      expect(dump).not.toContain(userId);
      expect(dump).not.toContain("0xabc");
      // Unrelated metadata stays
      expect(
        entries.find((e) => e.action === "POST /products")!.metadata,
      ).toEqual({ statusCode: 201 });
    });

    it("keeps the entries of an account whose e-mail contains the erased one", async () => {
      const registerRes = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: { email: "admin@test.com", password: "password123" },
      });
      const cookie = `galileo_at=${parseCookies(registerRes).galileo_at}`;
      const entry = (description: string) => ({
        actor: "someone-else",
        action: "PATCH /products/:id",
        resource: "product",
        metadata: { body: { description } },
      });
      const kept = [
        "superadmin@test.com",
        "super.admin@test.com",
        "super+admin@test.com",
        "admin@test.com.example",
        "adminXtest.com",
      ];
      const erased = [
        "admin@test.com",
        "Contact: ADMIN@test.com.",
        "Contact\nadmin@test.com\n",
        "<admin@test.com>, superadmin@test.com",
      ];
      await app.prisma.auditLog.createMany({
        data: [...kept, ...erased].map(entry),
      });

      const response = await app.inject({
        method: "DELETE",
        url: "/auth/me/data",
        headers: { cookie, "x-galileo-client": "1" },
        payload: { confirm: "DELETE_MY_ACCOUNT" },
      });
      expect(response.statusCode).toBe(200);

      const entries = await app.prisma.auditLog.findMany({
        where: { actor: "someone-else" },
      });
      const left = entries
        .map((e) => (e.metadata as { body?: { description: string } }).body)
        .flatMap((body) => (body ? [body.description] : []));
      expect(left.sort()).toEqual([...kept].sort());
      expect(entries).toHaveLength(kept.length + erased.length);
    });

    it("rejects the access token once the account is erased", async () => {
      const credentials = {
        email: "stale-token@test.com",
        password: "password123",
      };
      const brand = await app.prisma.brand.create({
        data: {
          name: "Stale Brand",
          slug: "stale-brand-gdpr",
          did: "did:galileo:brand:stale-brand-gdpr",
        },
      });
      const registerRes = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: credentials,
      });
      const userId = registerRes.json().data.user.id;
      await app.prisma.user.update({
        where: { id: userId },
        data: { brandId: brand.id, role: "BRAND_ADMIN" },
      });
      const loginRes = await app.inject({
        method: "POST",
        url: "/auth/login",
        payload: credentials,
      });
      const headers = {
        cookie: `galileo_at=${parseCookies(loginRes).galileo_at}`,
        "x-galileo-client": "1",
      };
      const addWebhook = () =>
        app.inject({
          method: "POST",
          url: "/webhooks",
          headers,
          payload: {
            url: "https://example.com/webhook",
            events: ["MINTED"],
          },
        });
      expect((await addWebhook()).statusCode).toBe(201);

      const audited = () => app.prisma.auditLog.count();
      await vi.waitFor(async () => expect(await audited()).toBe(4));
      const erasure = await app.inject({
        method: "DELETE",
        url: "/auth/me/data",
        headers,
        payload: { confirm: "DELETE_MY_ACCOUNT" },
      });
      expect(erasure.statusCode).toBe(200);
      await vi.waitFor(async () => expect(await audited()).toBe(5));

      const read = await app.inject({
        method: "GET",
        url: "/products",
        headers,
      });
      expect([read.statusCode, (await addWebhook()).statusCode]).toEqual([
        401, 401,
      ]);
      expect(
        await app.prisma.auditLog.count({ where: { actor: userId } }),
      ).toBe(0);
    });

    it("does not write the e-mail to the logs on registration", async () => {
      const info = vi.spyOn(app.log, "info");
      try {
        const res = await app.inject({
          method: "POST",
          url: "/auth/register",
          payload: {
            email: "logged@test.com",
            password: "password123",
            brandName: "Some Brand",
          },
        });
        expect(res.statusCode).toBe(201);
        // Entries written by the route; Fastify serializes its own req and res
        const entries = info.mock.calls.filter(
          ([fields]) => !("req" in Object(fields) || "res" in Object(fields)),
        );
        expect(entries.length).toBeGreaterThan(0);
        expect(JSON.stringify(entries)).not.toContain("logged@test.com");
      } finally {
        info.mockRestore();
      }
    });

    it("preserves products belonging to the user's brand", async () => {
      // Register user
      const registerRes = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: {
          email: "keep-products@test.com",
          password: "password123",
        },
      });
      const userId = registerRes.json().data.user.id;

      // Create brand and assign to user as BRAND_ADMIN
      const brand = await app.prisma.brand.create({
        data: {
          name: "Keep Brand",
          slug: "keep-brand-gdpr",
          did: "did:galileo:brand:keep-brand-gdpr",
        },
      });
      const brandId = brand.id;
      await app.prisma.user.update({
        where: { id: userId },
        data: { brandId, role: "BRAND_ADMIN" },
      });

      const loginRes = await app.inject({
        method: "POST",
        url: "/auth/login",
        payload: {
          email: "keep-products@test.com",
          password: "password123",
        },
      });
      const loginCookies = parseCookies(loginRes);

      // Create a product
      await app.inject({
        method: "POST",
        url: "/products",
        headers: {
          cookie: `galileo_at=${loginCookies.galileo_at}`,
          "x-galileo-client": "1",
        },
        payload: {
          gtin: VALID_GTIN,
          serialNumber: "SN-KEEP-001",
          name: "Keep Product",
          category: "Watches",
        },
      });

      // Delete user data
      await app.inject({
        method: "DELETE",
        url: "/auth/me/data",
        headers: {
          cookie: `galileo_at=${loginCookies.galileo_at}`,
          "x-galileo-client": "1",
        },
        payload: { confirm: "DELETE_MY_ACCOUNT" },
      });

      // Verify products still exist
      const products = await app.prisma.product.findMany({
        where: { brandId },
      });
      expect(products.length).toBe(1);
      expect(products[0]!.name).toBe("Keep Product");
    });

    it("clears auth cookies in the response", async () => {
      const registerRes = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: {
          email: "clearcookies@test.com",
          password: "password123",
        },
      });
      const cookies = parseCookies(registerRes);

      const response = await app.inject({
        method: "DELETE",
        url: "/auth/me/data",
        headers: {
          cookie: `galileo_at=${cookies.galileo_at}`,
          "x-galileo-client": "1",
        },
        payload: { confirm: "DELETE_MY_ACCOUNT" },
      });

      expect(response.statusCode).toBe(200);

      // Check Set-Cookie headers contain cleared cookies
      const rawCookies = response.headers["set-cookie"];
      const cookieHeaders = Array.isArray(rawCookies)
        ? rawCookies
        : [rawCookies];
      const atHeader = cookieHeaders.find((h) => h?.startsWith("galileo_at="));
      const rtHeader = cookieHeaders.find((h) => h?.startsWith("galileo_rt="));
      expect(atHeader).toBeDefined();
      expect(rtHeader).toBeDefined();
    });

    it("returns 401 without auth cookie", async () => {
      const response = await app.inject({
        method: "DELETE",
        url: "/auth/me/data",
        headers: {
          "x-galileo-client": "1",
        },
      });

      expect(response.statusCode).toBe(401);
      const body = response.json();
      expect(body.success).toBe(false);
    });

    it("returns 403 without X-Galileo-Client header (CSRF)", async () => {
      const registerRes = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: {
          email: "nocsrf@test.com",
          password: "password123",
        },
      });
      const cookies = parseCookies(registerRes);

      const response = await app.inject({
        method: "DELETE",
        url: "/auth/me/data",
        headers: {
          cookie: `galileo_at=${cookies.galileo_at}`,
        },
      });

      expect(response.statusCode).toBe(403);
      const body = response.json();
      expect(body.success).toBe(false);
      expect(body.error.code).toBe("CSRF_REQUIRED");
    });
  });
});
