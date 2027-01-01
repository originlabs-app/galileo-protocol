import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
  vi,
} from "vitest";
import type { FastifyInstance } from "fastify";

vi.mock("viem", () => ({
  createPublicClient: vi.fn(() => ({ verifyMessage: vi.fn() })),
  createWalletClient: vi.fn(),
  http: vi.fn(),
  parseEther: vi.fn((v: string) => BigInt(Math.floor(parseFloat(v) * 1e18))),
  formatEther: vi.fn((v: bigint) => (Number(v) / 1e18).toString()),
  isAddress: vi.fn(() => true),
}));

vi.mock("viem/accounts", () => ({
  privateKeyToAccount: vi.fn(),
}));

vi.mock("viem/chains", () => ({
  baseSepolia: { id: 84532, name: "Base Sepolia" },
}));

const verifyOnChain = vi.hoisted(() => vi.fn());
vi.mock("../src/services/blockchain/verify.js", async (importOriginal) => ({
  ...(await importOriginal<
    typeof import("../src/services/blockchain/verify.js")
  >()),
  verifyOnChain,
}));

import { parseCookies, cleanDb } from "./helpers.js";

const VALID_GTIN_13 = "4006381333931";
const CSRF = { "x-galileo-client": "test" };

describe("POST /products/:id/verify", () => {
  let app: FastifyInstance;

  let brandAdminCookie: string;
  let testBrandId: string;

  beforeAll(async () => {
    const { buildApp } = await import("../src/server.js");
    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await cleanDb(app.prisma);
    verifyOnChain.mockReset();

    const brand = await app.prisma.brand.create({
      data: {
        name: "Verify Test Brand",
        slug: "verify-test-brand",
        did: "did:galileo:brand:verify-test-brand",
      },
    });
    testBrandId = brand.id;

    // Helper to register, set role, login, and return cookie
    async function setupUser(
      email: string,
      role: string,
      brandId?: string,
    ): Promise<string> {
      const reg = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: { email, password: "password123" },
      });
      const userId = reg.json().data.user.id;
      await app.prisma.user.update({
        where: { id: userId },
        data: { role, ...(brandId ? { brandId } : {}) },
      });
      const login = await app.inject({
        method: "POST",
        url: "/auth/login",
        payload: { email, password: "password123" },
      });
      const cookies = parseCookies(login);
      return `galileo_at=${cookies.galileo_at}`;
    }

    brandAdminCookie = await setupUser(
      "verify-ba@test.com",
      "BRAND_ADMIN",
      testBrandId,
    );
  });

  /** Create a product and mint it so it becomes ACTIVE */
  async function createMintedProduct(
    cookie: string,
    serial = "VERIFY-001",
  ): Promise<string> {
    const createRes = await app.inject({
      method: "POST",
      url: "/products",
      headers: { cookie, ...CSRF },
      payload: {
        name: "Verifiable Product",
        gtin: VALID_GTIN_13,
        serialNumber: serial,
        brandId: testBrandId,
        category: "Watches",
      },
    });
    const productId = createRes.json().data.product.id;

    await app.inject({
      method: "POST",
      url: `/products/${productId}/mint`,
      headers: { cookie, ...CSRF },
    });

    // The contract carries the same identity as the record
    const { did, gtin, serialNumber } = await app.prisma.product.update({
      where: { id: productId },
      data: {
        passport: { update: { tokenAddress: `0x${"a".repeat(40)}` } },
      },
    });
    verifyOnChain.mockResolvedValue({
      found: true,
      productDID: did,
      gtin,
      serialNumber,
      isDecommissioned: false,
    });

    return productId;
  }

  /** Create a DRAFT product (not minted) */
  async function createDraftProduct(
    cookie: string,
    serial = "DRAFT-V-001",
  ): Promise<string> {
    const createRes = await app.inject({
      method: "POST",
      url: "/products",
      headers: { cookie, ...CSRF },
      payload: {
        name: "Draft Product",
        gtin: VALID_GTIN_13,
        serialNumber: serial,
        brandId: testBrandId,
        category: "Watches",
      },
    });
    return createRes.json().data.product.id;
  }

  it("verifies an ACTIVE product and returns verified: true with VERIFIED event", async () => {
    const productId = await createMintedProduct(brandAdminCookie);

    const res = await app.inject({
      method: "POST",
      url: `/products/${productId}/verify`,
      headers: { ...CSRF },
      payload: { location: "Paris, France", userAgent: "TestScanner/1.0" },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.success).toBe(true);
    expect(body.data.verified).toBe(true);
    expect(body.data.product).toBeDefined();
    expect(body.data.product.status).toBe("ACTIVE");
    expect(body.data.product.passport).toBeDefined();
    expect(body.data.product.events).toBeDefined();

    // Check that a VERIFIED event was created
    const verifiedEvent = body.data.product.events.find(
      (e: { type: string }) => e.type === "VERIFIED",
    );
    expect(verifiedEvent).toBeDefined();

    const stored = await app.prisma.productEvent.findFirstOrThrow({
      where: { productId, type: "VERIFIED" },
    });
    expect(stored.data).toEqual({
      location: "Paris, France",
      userAgent: "TestScanner/1.0",
    });
    expect(stored.performedBy).toBeNull();
  });

  it("erases the place, browser and author of the verifications of a deleted account", async () => {
    const productId = await createMintedProduct(brandAdminCookie, "ERASED-001");
    const verify = (cookie?: string) =>
      app.inject({
        method: "POST",
        url: `/products/${productId}/verify`,
        headers: { ...(cookie ? { cookie } : {}), ...CSRF },
        payload: { location: "Lyon, France", userAgent: "OwnBrowser/1.0" },
      });
    const verifications = () =>
      app.prisma.productEvent.findMany({
        where: { productId, type: "VERIFIED" },
        orderBy: { createdAt: "asc" },
      });
    const audits = () =>
      app.prisma.auditLog.findMany({
        where: { action: "POST /products/:id/verify" },
        orderBy: { createdAt: "asc" },
      });

    expect((await verify(brandAdminCookie)).statusCode).toBe(200);
    expect((await verifications())[0]!.performedBy).not.toBeNull();
    await vi.waitFor(async () => expect(await audits()).toHaveLength(1));

    const erasure = await app.inject({
      method: "DELETE",
      url: "/auth/me/data",
      headers: { cookie: brandAdminCookie, ...CSRF },
      payload: { confirm: "DELETE_MY_ACCOUNT" },
    });
    expect(erasure.statusCode).toBe(200);
    const [erased] = await verifications();
    expect([erased!.data, erased!.performedBy]).toEqual([{}, null]);
    const [audit] = await audits();
    expect([audit!.metadata, audit!.actor, audit!.ip]).toEqual([{}, null, null]);

    // The token is still signed: the public endpoint treats it as anonymous
    expect((await verify(brandAdminCookie)).statusCode).toBe(200);
    expect((await verifications())[1]!.performedBy).toBeNull();
    await vi.waitFor(async () => expect(await audits()).toHaveLength(2));
    expect((await audits())[1]!.actor).toBeNull();

    // Other events keep what describes the product
    const created = await app.prisma.productEvent.findFirstOrThrow({
      where: { productId, type: "CREATED" },
    });
    expect(created.data).toMatchObject({ serialNumber: "ERASED-001" });
  });

  it("returns only the fields of the public resolver", async () => {
    const productId = await createMintedProduct(brandAdminCookie, "PUBLIC-001");
    const owner = `0x${"b".repeat(40)}`;
    await app.prisma.product.update({
      where: { id: productId },
      data: { walletAddress: owner },
    });

    const res = await app.inject({
      method: "POST",
      url: `/products/${productId}/verify`,
      headers: { cookie: brandAdminCookie, ...CSRF },
      payload: { location: "Paris, France" },
    });

    const { product } = res.json().data;
    expect(Object.keys(product).sort()).toEqual([
      "brand",
      "category",
      "description",
      "did",
      "events",
      "gtin",
      "name",
      "passport",
      "serialNumber",
      "status",
    ]);
    expect(Object.keys(product.brand).sort()).toEqual(["did", "name"]);
    expect(Object.keys(product.passport).sort()).toEqual([
      "chainId",
      "digitalLink",
      "mintedAt",
      "tokenAddress",
      "txHash",
    ]);
    for (const event of product.events) {
      expect(Object.keys(event).sort()).toEqual(["createdAt", "type"]);
    }
    for (const hidden of [productId, testBrandId, owner, "Paris, France"]) {
      expect(res.body).not.toContain(hidden);
    }
  });

  it("does not verify or record an event when the contract does not match", async () => {
    const productId = await createMintedProduct(
      brandAdminCookie,
      "MISMATCH-V-001",
    );
    const onChain = await verifyOnChain();

    for (const result of [
      { found: false },
      { ...onChain, serialNumber: "SN-OTHER" },
    ]) {
      verifyOnChain.mockResolvedValue(result);
      const res = await app.inject({
        method: "POST",
        url: `/products/${productId}/verify`,
        headers: { ...CSRF },
      });

      expect(res.statusCode).toBe(200);
      expect(res.json().data).toEqual({
        verified: false,
        status: "ACTIVE",
        reason: "Product is not verified on blockchain",
      });
    }

    const events = await app.prisma.productEvent.count({
      where: { productId, type: "VERIFIED" },
    });
    expect(events).toBe(0);
  });

  it("returns verified: false for a DRAFT product", async () => {
    const productId = await createDraftProduct(brandAdminCookie);

    const res = await app.inject({
      method: "POST",
      url: `/products/${productId}/verify`,
      headers: { ...CSRF },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.success).toBe(true);
    expect(body.data.verified).toBe(false);
    expect(body.data.status).toBe("DRAFT");
    expect(body.data.reason).toBe("Product is not active");
  });

  it("returns verified: false for a RECALLED product", async () => {
    const productId = await createMintedProduct(
      brandAdminCookie,
      "RECALLED-V-001",
    );

    // Recall the product
    await app.inject({
      method: "POST",
      url: `/products/${productId}/recall`,
      headers: { cookie: brandAdminCookie, ...CSRF },
      payload: { reason: "Safety concern" },
    });

    const res = await app.inject({
      method: "POST",
      url: `/products/${productId}/verify`,
      headers: { ...CSRF },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.success).toBe(true);
    expect(body.data.verified).toBe(false);
    expect(body.data.status).toBe("RECALLED");
    expect(body.data.reason).toBe("Product is not active");
  });

  it("returns 404 for non-existent product", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/products/nonexistent-id/verify",
      headers: { ...CSRF },
    });

    expect(res.statusCode).toBe(404);
    const body = res.json();
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("NOT_FOUND");
  });

  it("creates multiple VERIFIED events for repeated verifications (audit trail)", async () => {
    const productId = await createMintedProduct(
      brandAdminCookie,
      "MULTI-V-001",
    );

    // Verify three times
    for (let i = 0; i < 3; i++) {
      await app.inject({
        method: "POST",
        url: `/products/${productId}/verify`,
        headers: { ...CSRF },
        payload: { location: `Location ${i}` },
      });
    }

    // Check that three VERIFIED events exist
    const events = await app.prisma.productEvent.findMany({
      where: { productId, type: "VERIFIED" },
      orderBy: { createdAt: "asc" },
    });

    expect(events).toHaveLength(3);
    expect((events[0]!.data as Record<string, unknown>).location).toBe(
      "Location 0",
    );
    expect((events[2]!.data as Record<string, unknown>).location).toBe(
      "Location 2",
    );
  });

  it("records authenticated user ID when auth cookie is present", async () => {
    const productId = await createMintedProduct(brandAdminCookie, "AUTH-V-001");

    const res = await app.inject({
      method: "POST",
      url: `/products/${productId}/verify`,
      headers: { cookie: brandAdminCookie, ...CSRF },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.data.verified).toBe(true);

    const { sub } = app.jwt.decode<{ sub: string }>(
      brandAdminCookie.split("=")[1]!,
    )!;
    const stored = await app.prisma.productEvent.findFirstOrThrow({
      where: { productId, type: "VERIFIED" },
    });
    expect(stored.performedBy).toBe(sub);
  });

  it("works without request body (body is optional)", async () => {
    const productId = await createMintedProduct(
      brandAdminCookie,
      "NOBODY-V-001",
    );

    const res = await app.inject({
      method: "POST",
      url: `/products/${productId}/verify`,
      headers: { ...CSRF },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.data.verified).toBe(true);
  });
});
