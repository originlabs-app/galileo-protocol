# Galileo Protocol — Roadmap

Galileo Protocol is an open-source platform enabling luxury brands to issue blockchain-backed Digital Product Passports (DPPs). Designed around the EU ESPR framework regulation 2024/1781, it combines GS1 Digital Link, W3C Decentralized Identifiers, and ERC-3643 permissioned tokens on Base L2. The project is led by Galileo Network EURL with support from Origin Labs. The open-source stack lets any brand, developer, or reseller take part without vendor lock-in.

## Vision

Build the **open standard for luxury product traceability on blockchain** — adopted by brands of all sizes, from independent maisons to global groups.

> *GS1 Digital Link, W3C DID and ERC-3643 in a single open-source stack, designed for EU Digital Product Passports.*

**Why brands adopt Galileo:**
1. **Regulatory readiness** — ESPR creates the Digital Product Passport; the detailed rules for each product group are still being written
2. **Anti-counterfeiting** — A scan compares the product record with its contract and says clearly when they do not match
3. **Interoperability** — Products changing hands across brands, resellers, and repair centers need a common, open standard
4. **Open governance** — The proposed charter caps representation at 2 steering committee seats per organization; no seat is filled yet
5. **No license fee** — Apache 2.0: anyone can run, study and change the code

---

## Status Legend

| Marker | Meaning |
|--------|---------|
| ✅ | Shipped and tested |
| 🔄 | In Progress |
| 📋 | Planned — next to implement |
| 💡 | Future — roadmapped, post-pilot |
| 🔒 | Requires explicit approval before execution |

---

## Current Status — Public Test Network

As of January 1, 2027, the API, dashboard, verifier and website are online and use the public Base Sepolia test network. There is no main network deployment, and the smart contracts have not been independently audited.

### What shipped
- ✅ **API** — Accounts, product lifecycle, GS1 Digital Link resolver, webhooks, and audit trail
- ✅ **Dashboard** — Product management, batch import, and audit export for brand administrators
- ✅ **Verifier** — QR scanning and a public product page with its history
- ✅ **On-chain comparison** — "Verified" appears only when the contract carries the same identifier, GTIN, and serial number
- ✅ **Base Sepolia mint** — One ERC-3643 contract deployed for one product, with a public transaction
- ✅ **Developer tools** — Testnet faucet and gas estimator on the website

### Upcoming
- 📋 **Identity registry redeployment** — Deploy the corrected registry on Base Sepolia
- 📋 **Identity roles** — Register brand identities and trusted issuers on-chain
- 📋 **On-chain transfer and recall** — Both update the database only today
- 📋 **Independent contract audit** — Required before any main network deployment

---

## Phase 1 — Foundation ✅ Complete

All features shipped across the initial development cycle.

### Authentication & Security
- ✅ Session-based authentication with secure cookie handling (no localStorage)
- ✅ Web3 wallet sign-in via Sign-In With Ethereum (SIWE / EIP-4361) with one-time nonce (5-min TTL)
- ✅ RBAC: ADMIN, BRAND_ADMIN, OPERATOR, VIEWER roles with per-brand data scoping
- ✅ ERC-1271 Smart Wallet support (Coinbase passkey compatible)
- ✅ Wallet linking via EIP-191 signature
- ✅ Data export (GDPR Art. 15) and erasure (Art. 17) endpoints
- ✅ CSRF protection, rate limiting per IP address, and API versioning

### Product Lifecycle
- ✅ Product registry with GTIN validation (GS1 mod-10 check digit) and 14-digit normalization
- ✅ DID generation: `did:galileo:01:{gtin}:21:{serial}`
- ✅ Lifecycle state machine: DRAFT → MINTING → ACTIVE → TRANSFERRED / RECALLED
- ✅ Optimistic concurrency control for safe concurrent minting
- ✅ Product recall and ownership transfer
- ✅ Transfer recorded in the database after five checks (jurisdiction, blocklist, brand authorization, CPO contact, service center); the sanctions blocklist ships empty
- ✅ Product image upload with cloud storage integration
- ✅ QR code generation per GS1 Digital Link specification
- ✅ Bulk CSV import (up to 500 products per batch, with per-row validation and error reporting)
- ✅ Batch minting (up to 100 DRAFT products at once)
- ✅ Public product verification endpoint

### GS1 & Blockchain
- ✅ GS1 Digital Link resolver: `GET /01/:gtin/21/:serial` → JSON-LD Digital Product Passport
- ✅ `@galileo/shared`: Zod schemas, GTIN validation, DID utilities, GS1 URL encoding, 8 luxury categories
- ✅ viem chain client configured for Base Sepolia with fallback transport
- ✅ ERC-3643 Solidity contracts with a Foundry test suite

### B2B Dashboard
- ✅ Product list with filtering, sorting, and pagination
- ✅ Product creation with real-time GTIN and serial validation
- ✅ Product detail with full lifecycle controls (mint, transfer, recall)
- ✅ Batch CSV import with drag-and-drop and per-row error reporting
- ✅ Audit log with CSV/JSON export and date-range filtering
- ✅ GDPR self-service (data export and account deletion)
- ✅ Brand onboarding wizard
- ✅ Web3 wallet connection (MetaMask, Rabby, Coinbase Smart Wallet via wagmi)
- ✅ Error boundaries on all critical pages

### Consumer Scanner PWA
- ✅ QR scanning via native Barcode Detection API (ZXing WASM fallback)
- ✅ Public product page with provenance timeline
- ✅ Material composition display
- ✅ GS1 Digital Link deep-link routing (`/01/:gtin/21/:serial`)
- ✅ Home and scan pages open offline; results always require a connection
- ✅ Camera guidance UX

### Observability & Operations
- ✅ Health probes (database + blockchain connectivity)
- ✅ Structured logging with PII redaction
- ✅ Error tracking and alerting
- ✅ Webhook system: outbox pattern, HMAC-SHA256 signing, exponential backoff retry
- ✅ Append-only audit trail with actor anonymization on account deletion
- ✅ Multi-stage Docker image with health check
- ✅ CI pipeline (typecheck, lint, and tests on every change to the main branch)

### Testing
- ✅ Unit and integration tests for the API and the shared library
- ✅ Playwright browser tests (sign-in, product lifecycle, batch import, wallet sign-in, audit export, transfers, verifier)
- ✅ Isolated test database environment

---

## Phase 2 — Blockchain Live 🔄 In Progress

**Goal:** Every step of the product lifecycle recorded on Base Sepolia, from minting to transfer and recall.

### Contract Deployment ✅
- ✅ Deploy ERC-3643 contract set to Base Sepolia
- ✅ Verify deployment manifest and public contract references
- ✅ Fund the minting wallet on Base Sepolia
- ✅ Execute and record a first product mint
- ✅ Record public evidence:
  - Minting wallet: `0xf9e9633D6f23dEa639B64c5A16b5BB22636599B9`
  - Token: `0x11ef46e76ae5fbd0b14e29ac7b1fd93ad5ea01f9`
  - Compliance: `0x688e071B5C7C09c7A9aA6fF0fdd204AD8a7a95Ee`
  - Mint transaction: `0x9cca203f8c3d988ac79bd5ea5c17cfd23a76d0d1393f32e0fb0f82875ccbc026`

### Identity Roles 📋
- 📋 Redeploy `GalileoIdentityRegistry` with the trusted-issuer check
- 📋 Grant `REGISTRY_ADMIN_ROLE` and `AGENT_ROLE` to the minting wallet
- 📋 Require a registered brand identity before minting

### Minting 🔄
- ✅ The API deploys one compliance contract and one `GalileoToken` per product when a wallet is configured
- ✅ Transaction hash, contract address, chain, and date stored on each passport
- 🔄 Unpause new tokens and attach their transfer rules after deployment
- 📋 Document gas benchmarks for mint, transfer, and recall operations

### Real Transfer & Recall On-Chain 📋
- 📋 Transfer endpoint calls `GalileoToken.transferWithCompliance()` on-chain
- 📋 Recall endpoint triggers on-chain token freeze or burn
- 📋 Transaction hashes stored for all on-chain events

### Verifier — On-Chain Verification 🔄
- ✅ Compare identifier, GTIN, serial number, and service status with the contract
- ✅ Link to the block explorer for the mint transaction and the contract
- 📋 Show the current token owner read from the chain

### Webhook Notifications for On-Chain Events 📋
- 📋 Emit `product.minted`, `product.transferred`, `product.recalled` webhook events with transaction hash
- 📋 On-chain event listener feeding the webhook outbox in real time

### Dashboard — Minting UX 📋
- 📋 Mint flow: review product data → wallet prompt → sign transaction → confirmation with transaction hash
- 📋 Transaction pending state (spinner, block confirmation progress)
- 📋 Block explorer link in product detail after a successful mint

### Developer Tools 🔄
- ✅ **Gas estimator** — Preview the cost of minting, transferring, and recalling a product
- ✅ **Developer faucet** — Testnet ETH for developers on Base Sepolia, rate-limited by wallet address
- 📋 **Bridge page** — Move testnet ETH to Base Sepolia from the website

---

## Phase 3 — Enterprise Ready 💡 Planned

**Goal:** Several brands operate independently on one installation with full data isolation.

### Multi-Tenant Workspace Isolation
- 💡 Row-level security at the database level per workspace
- 💡 Workspace-scoped URL routing
- 💡 Cross-workspace visibility for the ADMIN role

### Role & Access Refinement
- 💡 Refined OPERATOR role: verify actions without write access
- 💡 Team invite flow: email invitation with role assignment
- 💡 MFA: TOTP and passkey support for administrators

### Extended Product Events
- 💡 New lifecycle events: REPAIRED, CPO_CERTIFIED, OWNERSHIP_CHANGED
- 💡 Corresponding API endpoints for repair certification and CPO workflows
- 💡 Human review workflow for compliance rejections (GDPR Art. 22)

### Audit & Compliance Exports
- 💡 Advanced audit log filtering by actor, action, and date range
- 💡 PDF compliance report generation (regulatory-ready, branded output)
- 💡 GDPR Data Protection Impact Assessment (DPIA) completed
- 💡 Automated data retention enforcement

### Bulk Operations
- 💡 Bulk status updates (bulk recall, bulk archive)
- 💡 Bulk ownership transfer
- 💡 Background job tracking for large imports
- 💡 Product export to CSV and Excel

### API Key Management
- 💡 API key creation, rotation, and revocation per brand
- 💡 Scoped permissions per key (read-only, write, webhook-only)
- 💡 API key usage analytics

### Webhook Management UI
- 💡 Delivery history with per-event status (delivered, failed, retrying)
- 💡 Manual retry for failed deliveries
- 💡 Per-subscription event filtering

### Token Factory 💡
- 💡 No-code interface for brands to deploy their own ERC-3643 token contract without writing Solidity
- 💡 Guided deployment flow using audited templates

### Token Explorer 💡
- 💡 Public explorer for all Galileo tokens on Base — browse any ERC-3643 token and view its full transfer history
- 💡 Interactive provenance visualization (timeline and graph) per token ID

### Additional Tools 💡
- 💡 Batch token transfer to multiple recipients in a single transaction
- 💡 Recall and burn manager with dual-confirmation (brand admin + on-chain signature)
- 💡 Product authenticator as a standalone public web page — NFC or QR verification with no app install required
- 💡 Authenticity certificate viewer — printable format with product metadata, ownership history, and compliance claims
- 💡 USDC payment integration for ownership transfers and certification services on Base

---

## Phase 4 — Open Identity 💡 Future

**Goal:** Public tools to check who issued a passport and which identities the contracts trust.

### Identity Tooling 💡
- 💡 Public interface to verify the ERC-3643 claim status of any wallet address
- 💡 Self-service KYC/KYB onboarding portal for partners and resellers
- 💡 Public browser for the Trusted Issuers Registry (TIR), verifiable on-chain

### Autonomous Protocol Agent 💡
- 💡 An on-chain agent capable of handling routine operations autonomously: batch minting, identity registration, and claim issuance
- 💡 Verifiable on-chain brand profiles showcasing participation history and compliance credentials

---

## Phase 5 — Scale & Compliance 💡 Future

### Mainnet Deployment
- 💡 Base Mainnet deployment following independent smart contract security audit
- 💡 GDPR Data Protection Impact Assessment (DPIA) completed and signed off
- 💡 Coordinated migration from Base Sepolia testnet

### Multi-Chain Support
- 💡 Alternative chain support for lower-gas markets
- 💡 Cross-chain DPP resolver: resolve a DID regardless of which chain it was issued on

### Internationalization
- 💡 Full i18n support for luxury markets: EN, FR, IT, ZH, JA
- 💡 RTL layout support
- 💡 Localized GS1 Digital Link descriptions

### Mobile Native Scanner
- 💡 Native iOS and Android scanner app replacing the PWA
- 💡 Offline-first with local encrypted cache
- 💡 NFC tag reading in addition to QR
- 💡 Augmented reality overlay for in-store authentication

### Analytics & Reporting
- 💡 Brand analytics: scan heatmaps, verification frequency, geographic distribution
- 💡 Counterfeiting anomaly detection: unusual scan patterns and geographic outliers
- 💡 SOC 2 Type II certification
- 💡 ISO 27001 alignment

### Open Source Developer Experience
- 💡 Public SDK: `@galileo/sdk` (TypeScript and Python)
- 💡 CLI tool: `npx @galileo/cli create-product` — standalone command-line DPP creation
- 💡 Docker Compose sandbox for one-command local setup
- 💡 Comprehensive developer documentation portal
- 💡 Sandbox environment with testnet contracts and pre-seeded demo data
- 💡 Helm chart for Kubernetes deployments
- 💡 Published npm packages: `@galileo/shared`, `@galileo/sdk`, `@galileo/contracts`
- 💡 Docker images on GitHub Container Registry

### Community & Governance
- 💡 Technical Steering Committee: 3–5 members, max 2 seats per organization (anti-dominance rule)
- 💡 Discord server and developer mailing list
- 💡 Public bug bounty program
- 💡 Design partner program: 2–3 mid-market luxury brands for the initial pilot

---

## Base Ecosystem Integration 💡 Future

Galileo Protocol is built on Base — Coinbase's L2 network. The Base ecosystem offers a set of developer services that, when integrated, would make Galileo significantly more accessible for brands and consumers alike: no ETH required, AI-powered automation, native wallet experiences, and on-chain analytics from day one.

### Gas Sponsorship — Base Paymaster 💡
- 💡 **Brand-sponsored gas** — Brands cover the transaction cost for all on-chain operations; consumers never need ETH to verify, transfer, or interact with their product passport
- 💡 **Policy-based sponsorship rules** — Configure which operations are gas-sponsored and up to what daily limit per brand wallet
- 💡 **Seamless UX for consumers** — Scanning a product and recording provenance becomes a zero-friction action, no wallet setup required

### High-Volume Efficiency — Base Batched 💡
- 💡 **Batch minting at scale** — Group hundreds of mint operations into a single transaction, reducing per-unit gas cost significantly for large brands
- 💡 **Batch ownership transfers** — Process secondary market transfers in bulk for trade-in programs and certified pre-owned workflows
- 💡 **Cost benchmarks** — Publish gas estimates per operation so brands can forecast infrastructure costs before committing

### Wallet & Authentication — OnchainKit 💡
- 💡 **Unified wallet connection** — Integrate OnchainKit's wallet components for a consistent connection experience across Coinbase Wallet, MetaMask, and smart wallets
- 💡 **Passkey-based Smart Wallets** — Allow brands and consumers to onboard without seed phrases, using biometric passkeys via Coinbase Smart Wallet
- 💡 **Identity components** — Display verified on-chain brand identity and product ownership directly in the scanner UI using OnchainKit primitives

### On-Chain Automation — AgentKit 💡
- 💡 **Autonomous minting agent** — An AI agent that monitors incoming product registrations and triggers on-chain minting automatically, without manual brand intervention
- 💡 **DPP maintenance agent** — Detect when a product's compliance claims are about to expire and automatically initiate renewal workflows
- 💡 **Compliance reporting agent** — Aggregate on-chain events and generate ESPR-aligned compliance reports on a scheduled basis, fully automated

### Embedded Experiences — Mini Apps 💡
- 💡 **In-wallet product passport** — A Mini App embedded in Coinbase Wallet that lets consumers view, verify, and share their product provenance without leaving the wallet interface
- 💡 **Brand storefronts** — Lightweight Mini Apps for brands to surface their product catalog and ownership history directly to wallet users
- 💡 **CPO marketplace widget** — A Mini App enabling consumers to initiate certified pre-owned transfers directly from their wallet, with on-chain settlement

### On-Chain Analytics — Spindl 💡
- 💡 **Scan-to-verify attribution** — Track which QR scans convert to on-chain actions, giving brands insight into product engagement in the real world
- 💡 **Geographic verification heatmaps** — Visualize where products are being scanned and verified globally, useful for detecting gray-market distribution
- 💡 **Counterfeiting anomaly signals** — Detect unusual scan patterns (repeated scans of the same product from different locations) as early counterfeiting signals

### Blockchain Data Access — Base Data 💡
- 💡 **Real-time event streaming** — Subscribe to on-chain product events (minted, transferred, recalled) via Base webhooks for instant downstream processing
- 💡 **Archive node access** — Query full historical on-chain data for audit reports and compliance exports using Base's archive infrastructure
- 💡 **SQL-based analytics** — Run ad-hoc queries across product passport history using Base's SQL data access layer, directly from the dashboard

---

## Future Directions

> This section captures ideas the community is excited about. Nothing here is committed — these are directions worth exploring as the protocol matures. If any of these resonates with you, open a discussion on GitHub.

### AI-Powered Features
- 💡 **Counterfeit pattern detection** — ML-based analysis of anomalous scan patterns to surface potential counterfeit hotspots before they scale
- 💡 **Consumer product assistant** — Conversational AI embedded in the scanner to answer questions about a product's provenance, materials, and care instructions
- 💡 **Automated DPP content generation** — From a product photo, generate the initial Digital Product Passport fields to accelerate brand onboarding
- 💡 **ESPR compliance assistant** — Intelligent analysis of DPPs to identify gaps against ESPR 2027 requirements before regulatory deadlines
- 💡 **Dashboard onboarding agent** — Conversational guide for brand administrators navigating complex workflows for the first time
- 💡 **Audit log intelligence** — Natural language summaries and anomaly detection across audit logs

### Extended Blockchain Capabilities
- 💡 **Crypto payment integration** — Accept cryptocurrency payments for certification and minting fees
- 💡 **On-chain brand verifications** — Complementary identity claims for verified brands, building a trustworthy registry of participants
- 💡 **Sponsored transactions** — Protocol-sponsored gas fees for consumer interactions — zero friction for end-users scanning products
- 💡 **Smart Wallet for brand admins** — Passkey-based wallets for seamless and secure brand operations
- 💡 **Multi-asset bridge** — Extend the bridge interface to support ERC-20 tokens alongside native ETH
- 💡 **Cross-chain interoperability** — Resolve DPPs regardless of origin chain via established cross-chain messaging protocols

### Data & Privacy
- 💡 **Database-level isolation** — Per-brand row-level security at the database layer for maximum multi-tenant data separation
- 💡 **Extended MFA** — TOTP and passkey second factors for all administrator roles
- 💡 **Extended lifecycle events** — New product states for repair, CPO certification, and ownership transfer scenarios

---

## Personal Data Architecture

> Based on [EDPB Guidelines 02/2025](https://www.edpb.europa.eu/system/files/2025-04/edpb_guidelines_202502_blockchain_en.pdf).

**Core principle: zero personal data on-chain.**

### What goes on-chain (immutable, public)
- Token ID (uint256) — not personal data
- Product DID (`did:galileo:01:{gtin}:21:{serial}`) — identifies the product, not a person
- IPFS content hash (CID) — an integrity proof, not the data itself
- Brand identity claims (ONCHAINID) — corporate identity, not personal data
- Transfer events — wallet addresses only (pseudonymous)

### What stays off-chain (deletable, access-controlled)
- Customer names, emails, shipping addresses → database (GDPR-deletable)
- Product photos and certificates → cloud storage (deletable)
- KYC/AML documents → dedicated provider (5-year retention per 5AMLD, then deleted)
- Wallet-to-identity mappings → database (deletable on request)

### CRAB Model (Create-Read-Archive-Burn)
1. **Create** — personal data stored off-chain with an on-chain hash reference
2. **Read** — access controlled by RBAC and ONCHAINID claims
3. **Archive** — after the retention period, moved to cold storage
4. **Burn** — off-chain data deleted; the on-chain CID becomes an unresolvable orphan pointer (not personal data per EDPB guidelines)

### IPFS — Compute CID, Don't Pin
We compute the IPFS CID locally for tamper-evidence but do **not** pin to the IPFS network (incompatible with GDPR deletion requirements). Actual data is served from deletable, geo-restricted cloud storage.

---

## Architectural Constraints

Changes to these constraints go through the RFC process.

| # | Constraint | Rationale |
|---|-----------|-----------|
| 1 | **ERC-3643 only** (not ERC-721) | Product passports are permissioned tokens with compliance hooks — ERC-721 has no compliance layer |
| 2 | **Foundry only** (not Hardhat) | One toolchain, one source of truth |
| 3 | **Dedicated API server** (not framework route handlers) | Multi-tenant B2B with webhooks and background jobs requires a standalone server |
| 4 | **GTIN/serial identifiers** | DID format `did:galileo:01:{gtin}:21:{serial}` — GS1-native from day one |
| 5 | **PostgreSQL only** | No alternative databases or ORMs |
| 6 | **httpOnly cookies for auth** | No localStorage token storage, ever |
