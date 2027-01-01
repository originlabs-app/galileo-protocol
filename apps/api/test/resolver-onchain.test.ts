import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import type { FastifyInstance } from "fastify";

const verifyOnChain = vi.hoisted(() => vi.fn());
vi.mock("../src/services/blockchain/verify.js", async (importOriginal) => ({
  ...(await importOriginal<
    typeof import("../src/services/blockchain/verify.js")
  >()),
  verifyOnChain,
}));

import { buildApp } from "../src/server.js";
import { cleanDb, nextFixtureId } from "./helpers.js";

const GTIN = "4006381333931";
const SERIAL = "SN-CHAIN-001";
const DID = `did:galileo:01:0${GTIN}:21:${SERIAL}`;
const TOKEN = `0x${"a".repeat(40)}`;

describe("resolver blockchain verification", () => {
  let app: FastifyInstance;
  let productId: string;

  const onChain = {
    found: true,
    tokenAddress: TOKEN,
    productDID: DID,
    gtin: GTIN,
    serialNumber: SERIAL,
    productCategory: "TEST",
    isDecommissioned: false,
  };

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await cleanDb(app.prisma);
    const slug = `resolver-chain-${nextFixtureId("resolver-chain")}`;
    const brand = await app.prisma.brand.create({
      data: { name: "Chain Brand", slug, did: `did:galileo:brand:${slug}` },
    });
    const product = await app.prisma.product.create({
      data: {
        gtin: GTIN,
        serialNumber: SERIAL,
        did: DID,
        name: "Chain Product",
        category: "Accessories",
        status: "ACTIVE",
        brandId: brand.id,
        passport: {
          create: {
            digitalLink: `https://id.galileoprotocol.io/01/0${GTIN}/21/${SERIAL}`,
            txHash: `0x${"b".repeat(64)}`,
            tokenAddress: TOKEN,
            chainId: 84532,
            mintedAt: new Date(),
          },
        },
      },
    });
    productId = product.id;
  });

  async function resolveProduct() {
    const response = await app.inject({
      method: "GET",
      url: `/01/${GTIN}/21/${SERIAL}`,
    });
    expect(response.statusCode).toBe(200);
    return response.json();
  }

  async function resolveBlockchain() {
    return (await resolveProduct()).blockchain;
  }

  it("verifies a product whose contract carries the same identity", async () => {
    verifyOnChain.mockResolvedValue(onChain);

    expect((await resolveBlockchain()).verified).toBe(true);
  });

  it("does not verify a product linked to the contract of another product", async () => {
    verifyOnChain.mockResolvedValue({
      ...onChain,
      productDID: `did:galileo:01:0${GTIN}:21:SN-OTHER`,
      serialNumber: "SN-OTHER",
    });

    const blockchain = await resolveBlockchain();
    expect(blockchain.verified).toBe(false);
    expect(blockchain.onChainSerial).toBe("SN-OTHER");
  });

  it("does not verify a product decommissioned on-chain", async () => {
    verifyOnChain.mockResolvedValue({ ...onChain, isDecommissioned: true });

    const blockchain = await resolveBlockchain();
    expect(blockchain.verified).toBe(false);
    expect(blockchain.isDecommissioned).toBe(true);
  });

  it("does not verify a recalled product or an unreadable contract", async () => {
    verifyOnChain.mockResolvedValue({ found: false });
    expect((await resolveBlockchain()).verified).toBe(false);

    verifyOnChain.mockResolvedValue(onChain);
    await app.prisma.product.update({
      where: { id: productId },
      data: { status: "RECALLED" },
    });
    expect((await resolveBlockchain()).verified).toBe(false);
  });

  it("says \"verified\" only when the contract confirms the product", async () => {
    verifyOnChain.mockResolvedValue(onChain);
    expect((await resolveProduct()).status).toBe("verified");

    for (const result of [
      { ...onChain, isDecommissioned: true },
      { ...onChain, serialNumber: "SN-OTHER" },
      { found: false },
    ]) {
      verifyOnChain.mockResolvedValue(result);
      expect((await resolveProduct()).status).toBe("active");
    }

    verifyOnChain.mockResolvedValue(onChain);
    await app.prisma.product.update({
      where: { id: productId },
      data: { status: "RECALLED" },
    });
    expect((await resolveProduct()).status).toBe("recalled");
  });

  it("finds a product by either form of its GTIN", async () => {
    verifyOnChain.mockResolvedValue(onChain);

    for (const stored of [GTIN, `0${GTIN}`]) {
      await app.prisma.product.update({
        where: { id: productId },
        data: { gtin: stored },
      });
      for (const requested of [GTIN, `0${GTIN}`]) {
        const response = await app.inject({
          method: "GET",
          url: `/01/${requested}/21/${SERIAL}`,
        });
        expect(response.statusCode).toBe(200);
        expect(response.json()["@id"]).toBe(DID);
      }
    }
  });
});
