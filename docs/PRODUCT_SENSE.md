# Product Sense — Galileo Protocol

## What it is

Platform for luxury brands to authenticate physical products via blockchain-backed Digital Product
Passports. Designed for EU Regulation 2024/1781 (ESPR), whose product obligations apply through delegated
acts for each product group. Contracts are deployed on the Base Sepolia test network only. Target market:
luxury goods brands (watches, jewelry, leather goods, apparel) that need product provenance for
consumers, regulators, and transfer rules.

## Actors

| Actor | Role | Capabilities |
|-------|------|-------------|
| **ADMIN** | Platform operator | Audit logs, webhook management, cross-brand access |
| **BRAND_ADMIN** | Brand employee | Create/mint/recall products, batch ops, transfers, image upload, webhooks, audit export |
| **OPERATOR** | Brand partner | View, create and update products, image upload, scan QR |
| **VIEWER** | Read-only user | View products |
| **Consumer** | End user (unauthenticated) | Scan QR → scanner PWA shows provenance + material composition |

## Key user journeys

### Product authentication lifecycle
1. BRAND_ADMIN creates product (GTIN + serial number + metadata + category) → `DRAFT`
2. Optional: upload product image (stored in R2/S3)
3. BRAND_ADMIN mints → `ACTIVE` (DID: `did:galileo:01:{gtin}:21:{serial}`, DPP created, on-chain record)
4. QR code generated with GS1 Digital Link (`/01/{gtin}/21/{serial}`)
5. Consumer scans QR → scanner PWA shows provenance, material composition, authenticity

### Transfer to distribution
1. BRAND_ADMIN initiates transfer. The API runs 5 compliance modules (jurisdiction, sanctions, brand auth,
   CPO, service center). The jurisdiction is checked only when the caller declares one, and no sanctions
   list is connected.
2. Product → `TRANSFERRED` with wallet address recorded

### Batch operations
- CSV import: up to 500 products in one request (row-level validation + error report)
- Batch mint: up to 100 DRAFT products in one call

### Compliance & GDPR
- Audit log exportable (CSV/JSON) by ADMIN and BRAND_ADMIN roles
- GDPR Art. 15: user data export on demand
- GDPR Art. 17: user data erasure (user record deleted, `performedBy` cleared, user ID and IP address removed from audit entries)

## Product decisions

- **No direct identifiers on-chain**: designed to support GDPR; wallet addresses are on-chain
- **httpOnly cookies only** — no localStorage tokens, resilient against XSS token theft
- **SIWE (EIP-4361)** — wallet-only login path without email/password
- **GS1 Digital Link standard** — `/01/{gtin}/21/{serial}` makes QR codes interoperable
- **ERC-3643**: permissioned token standard, for transfer rules enforced on-chain
- **Fastify-only API** — no Next.js Route Handlers, single API surface to audit and secure

## Success metrics

- Products minted per brand per period
- Consumer scan events (verifications)
- Transfer compliance pass rate
- Batch import success rate
