# Galileo Protocol

**Open standard for luxury product traceability on blockchain**

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-green.svg)](https://github.com/originlabs-app/galileo-protocol/releases/tag/v1.0.0)

> *Protecting brand heritage and human craftsmanship through a common interoperable language.*

> **Status:** running on the public Base Sepolia test network. The smart contracts have not been independently audited, the Markdown specifications are drafts, and nothing here is deployed on a main network.

---

## Project Stewardship

**Galileo Luxury Standard** is an open-source software project led by **Galileo Network EURL**, based in France, with support from **Origin Labs**.

The project is developed as part of a collaboration between Galileo Network EURL and Origin Labs. Origin Labs provides technical assistance, development support, and repository hosting.

This repository is hosted under the Origin Labs GitHub organization for practical development and maintenance purposes.

---

## Overview

The Galileo Protocol provides specifications for Digital Product Passports, decentralized identity, and compliant token transfers.

### Key Features

- **Privacy by design** — Personal data stays in the database; only product identifiers and wallet addresses go on-chain
- **Digital Product Passports** — Schemas designed around the ESPR framework regulation (EU) 2024/1781
- **Permissioned Transfers** — ERC-3643 token contracts with modular transfer rules
- **Authentication & RBAC** — httpOnly cookie auth, UserPublic/UserInternal roles, CSRF header protection (`X-Galileo-Client`), SIWE wallet login, Smart Wallet (ERC-1271)
- **Product Management** — CRUD operations with GTIN validation, DID generation (`did:galileo`), Dashboard product pages (list, create, detail)
- **Blockchain Integration** — One ERC-3643 `GalileoToken` contract per product on Base Sepolia. Without a configured wallet the API records a simulated mint, which the verifier never shows as verified
- **GS1 Conformity** — Digital Link 1.6.0 resolver with 14-digit GTIN padding, check digit validation, JSON-LD with custom `galileo`/`gs1` context namespaces
- **Input validation** — Bounded fields (name 255, serial 20, description 2000, brand name 255), CSRF header on every mutating request, products scoped to the user's brand
- **Shared Validation** — GTIN check digits, 14-digit GTIN normalization, DID and GS1 URL helpers, 8 product categories shared by the API and the apps
- **Data rights** — Data export (GDPR Art. 15) and erasure (Art. 17) endpoints, personal data redacted from logs
- **Audit Trail** — Append-only audit log with CSV/JSON export, actor sanitization on user deletion
- **Wallet Authentication** — SIWE (EIP-4361) login, ERC-1271 Smart Wallet support (Coinbase), nonce-protected wallet linking
- **Batch Operations** — CSV import (up to 500 products) and batch mint (up to 100), with row-level validation and error reporting
- **Transfer rules** — Five checks before a transfer (jurisdiction, blocklist, brand authorization, CPO contact, service center). The sanctions blocklist ships empty, and API transfers update the database only, not the chain yet
- **Webhook System** — Outbox pattern with HMAC-SHA256 signing and exponential backoff retry
- **Observability** — Sentry error tracking, Vercel Analytics, structured Pino logging with PII redaction
- **Deployment Ready** — Vercel configs for frontend apps, multi-stage Dockerfile for API, HEALTHCHECK directive

---

## Architecture & Tech Stack

**Turborepo** monorepo using **pnpm** (versions locked by `pnpm-lock.yaml`):
- **API**: Fastify 5 server, Prisma 7, PostgreSQL
- **Dashboard**: Next.js app, shadcn/ui, Playwright e2e tests
- **Scanner**: Next.js PWA with QR scanning (barcode-detector), material composition display, GS1 deep links
- **Shared**: Utilities for GTIN validation, URL encoding, DID generation

---

## Quick Start / Local Development

### Prerequisites
- Node.js 22, pnpm, PostgreSQL 16+

### Setup Instructions

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Create the databases** (development and tests):
   ```bash
   createdb galileo_dev
   createdb galileo_test
   ```

3. **Configure the API:**
   ```bash
   cp apps/api/.env.example apps/api/.env
   ```
   Set `DATABASE_URL` to your PostgreSQL user and replace both JWT secrets.

4. **Create the tables and sample data:**
   ```bash
   pnpm --filter @galileo/api exec prisma generate
   pnpm db:push
   pnpm db:seed
   ```
   The seed creates the `admin@galileo.test` account with the password set in `SEED_ADMIN_PASSWORD`.

5. **Start the API, dashboard and verifier:**
   ```bash
   pnpm dev
   ```
   API on port 4000, dashboard on port 3000, verifier on port 3001. Without a blockchain wallet,
   minting is simulated and the verifier shows "Not verified on blockchain".

### Wallet Integration

- **Browser wallets**: MetaMask, Rabby, and other injected wallets via wagmi
- **Smart Wallets**: Coinbase Smart Wallet with passkey support (ERC-1271 verification)
- **SIWE Login**: Sign-In With Ethereum for wallet-only authentication
- **Wallet Linking**: Nonce-protected EIP-191 signature flow for linking wallet to existing account

---

## Testing

| Suite | Scope |
|-------|-------|
| `packages/shared` | GTIN validation, DID generation, schemas |
| `apps/api` | Accounts, products, minting, resolver, verification, transfers, webhooks, audit log |
| `apps/dashboard/e2e` | Playwright browser tests for the dashboard and the verifier |
| `contracts/test` | Foundry tests for the identity, token and compliance contracts |

The API tests need the tables in the test database, which is separate from the development one:

```bash
export DATABASE_URL_TEST="postgresql://YOUR_USER@localhost:5432/galileo_test"
env DATABASE_URL="$DATABASE_URL_TEST" pnpm db:push

pnpm test                                      # Unit and integration tests
pnpm --filter @galileo/dashboard exec playwright install chromium
pnpm --filter @galileo/dashboard test:e2e      # Browser tests
(cd contracts && forge test)                   # Smart contract tests, requires Foundry
pnpm typecheck && pnpm lint
NEXT_PUBLIC_API_URL=http://localhost:4000 NEXT_PUBLIC_RESOLVER_BASE_URL=http://localhost:4000 pnpm build
```

---

## API Endpoints Overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | public | Create account (an administrator assigns the brand) |
| POST | `/auth/login` | public | Login (sets httpOnly cookies) |
| POST | `/auth/logout` | authenticated | Clear cookies |
| POST | `/auth/refresh` | cookie | Refresh access token |
| GET | `/auth/me` | authenticated | Current user info + wallet address |
| POST | `/auth/link-wallet` | authenticated | Link wallet via EIP-191 signature |
| GET | `/auth/me/data` | authenticated | GDPR data export (Art. 15) |
| DELETE | `/auth/me/data` | authenticated + CSRF | GDPR erasure (Art. 17) |
| GET | `/auth/nonce` | authenticated | Generate nonce for wallet-link signing |
| GET | `/auth/siwe/nonce` | public | Generate SIWE nonce |
| POST | `/auth/siwe/verify` | public | Verify SIWE signature, issue session |
| GET | `/health` | public | Health check (DB + chain status) |
| POST | `/products` | BRAND_ADMIN+ | Create product |
| GET | `/products` | authenticated | List products (brand-scoped, filterable) |
| GET | `/products/:id` | authenticated | Product detail |
| PATCH | `/products/:id` | BRAND_ADMIN+ | Update DRAFT product |
| POST | `/products/:id/mint` | BRAND_ADMIN+ | Mint product (real chain write when configured, synthetic fallback otherwise) |
| POST | `/products/:id/recall` | BRAND_ADMIN+ | Recall product (ACTIVE -> RECALLED) |
| POST | `/products/:id/transfer` | BRAND_ADMIN+ | Transfer to wallet (with compliance check) |
| POST | `/products/:id/verify` | public | Compare with the contract, record an event when it matches |
| POST | `/products/:id/upload` | BRAND_ADMIN+ | Upload product image (multipart) |
| GET | `/products/:id/qr` | authenticated | QR code (PNG) |
| GET | `/products/stats` | authenticated | Product statistics |
| POST | `/products/batch-import` | BRAND_ADMIN+ | CSV import (max 500 rows) |
| POST | `/products/batch-mint` | BRAND_ADMIN+ | Batch mint DRAFT products (max 100) |
| GET | `/01/:gtin/21/:serial` | public | GS1 Digital Link resolver (JSON-LD) |
| GET | `/audit-log` | ADMIN | Audit log entries (paginated) |
| GET | `/audit-log/export` | ADMIN | Export audit log (CSV/JSON) |
| POST | `/webhooks` | BRAND_ADMIN+ | Register webhook subscription |
| GET | `/webhooks` | BRAND_ADMIN+ | List webhook subscriptions |

---

## Security

- **Authentication:** httpOnly cookies (SameSite=Lax), SHA-256 hashed refresh tokens, timing-safe login, CSRF header (`X-Galileo-Client`) on all mutating requests (POST/PATCH/DELETE/PUT)
- **Authorization:** RBAC with brandId scoping on all product routes, null-brandId guard (403)
- **Input Validation:** Zod schemas with bounds (name ≤255, serial ≤20, description ≤2000, brandName ≤255), scoped JSON parser (no global content-type override)
- **Frontend:** AuthProvider Context (single /auth/me fetch), SSR-safe AuthGuard (useSyncExternalStore), no localStorage tokens
- **Concurrency:** Optimistic concurrency control on mint (updateMany WHERE status=DRAFT, atomic 409 on race)
- **CI/CD:** pnpm cache + frozen-lockfile, Playwright E2E in CI, production API build for E2E
- **GS1 Conformity:** GTIN check digit validation, 14-digit padding normalization, JSON-LD with IndividualProduct type and custom galileo/gs1 context
- **Cookie Hardening:** `__Host-galileo_at` (access) + `__Secure-galileo_rt` (refresh) prefixes in production, carrying signed JWTs
- **Wallet Security:** Nonce-protected wallet linking (5-min TTL), SIWE with one-time nonce, ERC-1271 Smart Wallet verification
- **Data protection:** GDPR Art. 15/17 endpoints, audit trail with personal data removed on account deletion

See [SECURITY.md](SECURITY.md) for vulnerability reporting.

---

## Repository Structure

```text
├── apps/
│   ├── api/                   # Fastify 5 API server
│   ├── dashboard/             # Next.js B2B dashboard
│   └── scanner/               # Next.js scanner PWA (QR scanning, GS1 deep links)
├── packages/
│   └── shared/                # @galileo/shared utilities
├── contracts/                 # Solidity contracts and Foundry tests
├── website/                   # Next.js documentation portal
└── specifications/            # Schemas, guides, DID methods
```

*For details on compliance (GDPR, MiCA, ESPR), governance, and contributions, see `specifications/`, `governance/`, and `CONTRIBUTING.md`.*
