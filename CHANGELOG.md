# Changelog

All notable changes to Galileo Protocol are documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

## [2027-01-01] — One Look Across Site, Dashboard and Verifier

The dashboard and the public verifier now use the same typeface, ocean background and buttons as
galileoprotocol.io.

### Changed
- **Dashboard design** — Same typeface as the website, clearer welcome screen, and the four product figures
  grouped in a single band
- **Public verifier design** — Same typeface and background as the website, with the public test network
  stated at the top of the page
- **Roadmap** — Rewritten around what runs today on the public test network and what comes next
- **Specifications and documentation** — Examples use fictional brands, and planned features, draft documents and
  unfilled committee seats are labelled as such
- **Local setup** — The README steps start the API, dashboard and verifier from a fresh clone
- **Website icon** — Browsers and search engines now receive the Galileo icon instead of the framework default

### Fixed
- **Homepage header** — The depth indicator no longer sits behind the Galileo name
- **Security contact** — Vulnerabilities are reported through GitHub private reporting; the email address that did not work is gone from
  the policy, and the issue menu opens the current policy
- **Contact links** — The website links that led to a missing GitHub page now open the issue list
- **Dashboard on phones and tablets** — The menu moves to the top of the screen instead of covering the page
- **Website menu on tablets** — The compact menu stays until the full one fits beside the logo
- **Repeated verification** — Checking the same link again always shows the current result, so a recall is visible at once
- **Verified label** — The verifier says "Verified" only when the product's contract carries the same identifier,
  GTIN and serial number as the record, and is still in service. Otherwise it says "Not verified on blockchain"
- **Verification events** — The public verification endpoint records an event only when the contract matches the product
- **GTIN lookup** — A product is found with the 13-digit or the 14-digit form of its GTIN, whichever one was recorded
- **Public product page data** — The resolver answers `status: "verified"` only when the contract confirms the product.
  An active product without that confirmation is now `"active"`
- **Identity registry** — A claim is accepted only when it comes from the trusted issuer being checked, and a suspended
  issuer can no longer validate a consent given to another brand
- **Role claims** — A role that requires a claim accepts it only from a trusted issuer that is not suspended. The identity
  registry and access control contracts already deployed on Base Sepolia predate these fixes and will be redeployed
- **Offline scan page** — The scan page opens without a network and says that scanning needs a connection
- **Offline results** — A saved result is no longer shown without a connection, because the product may have been recalled since

### Security
- **Webhooks** — A brand receives only the events of its own products, and targets must be public HTTPS addresses
- **Public verification endpoint** — Returns only the fields already shown on the public product page
- **Rate limits** — Sign-in, registration and faucet limits apply per IP address and can no longer be raised with a cookie
- **Account erasure** — The audit log no longer keeps the account identifier, IP address or email of a deleted account.
  The place and browser of its verifications are erased too, its access token stops working at once, and the entries of
  an account with a longer email ending the same way are kept
- **Dependencies** — Next.js, Fastify and the JWT library updated past their published security advisories

## [2026-10-22] — Website Navigation & Search

### Changed
- **Specification library** — Readable titles, consistent category labels and links to the canonical pages
- **Page metadata** — Each page declares its own canonical address and sharing details

### Fixed
- **Mobile menu** — The closed menu no longer receives keyboard focus

## [2026-05-04] — Live Base Sepolia Mint & Public Readiness

Galileo now has a verified live mint on Base Sepolia and public documentation aligned with the current
blockchain rollout state.

### Added
- **Live Base Sepolia mint evidence** — Constructor-path mint verified on-chain with mint transaction
  `0x9cca203f8c3d988ac79bd5ea5c17cfd23a76d0d1393f32e0fb0f82875ccbc026`
- **Public contract references** — Deployment manifest documents GalileoToken
  `0x11ef46e76ae5fbd0b14e29ac7b1fd93ad5ea01f9` and GalileoCompliance
  `0x688e071B5C7C09c7A9aA6fF0fdd204AD8a7a95Ee`
- **Open-source readiness guard** — Public repo hygiene, ignored local env files, and CI public-release audit
- **Wallet setup documentation** — Local operator flow documented for funding the minting wallet and
  preserving recovery material outside Git

### Changed
- **Roadmap alignment** — Phase 2 status now separates shipped live mint evidence from the remaining identity
  role administration required before full API-driven minting
- **Blockchain deployment notes** — `README.md`, `DEPLOYMENT.md`, and `features.json` now reflect the live
  Base Sepolia verification state

### Security
- **Public-safe documentation pass** — Only public wallet addresses, contract addresses, and transaction hashes
  are documented; mnemonics, private keys, and local environment files remain excluded from Git

## [2026-03-22] — Public Test Network Deployment

All four components are now online on the public test network: API, Dashboard, Scanner, and Website.

### Added
- **Brand Dashboard live** — The B2B portal is deployed and open for brand onboarding
- **Consumer Scanner live** — The QR-based product verification PWA is accessible for end-users
- **Cloud storage for product assets** — Product images and Digital Passport assets are stored in Cloudflare R2
- **Smart contract verification** — Contracts are now verifiable on the Base Sepolia block explorer
- **Automated release pipeline** — Changesets + GitHub Actions for versioning, changelog generation, and release notes
- **Project engineering standards** — Documentation structure, agent guidelines, and architecture reference
- **Website /changelog and /roadmap** — Public-facing pages live with Base ecosystem integration section

### Fixed
- **Node.js ESM compatibility** — Postbuild script patches Prisma client `.js` extensions for ESM resolution in production
- **Container build reliability** — Smart contract `deployments/` artifacts correctly copied in multi-stage Docker build
- **Vercel deployment scope** — `.vercelignore` updated to exclude `/governance` and `/docs` from website builds

### Infrastructure
- **Production database live** — Full product registry and brand management schema deployed and migrated on Railway
- **End-to-end configuration verified** — Dashboard and Scanner correctly connected to the production API

## [1.0.0] — 2026-03-20 — Foundation Release

The complete Galileo Protocol foundation: authentication, product lifecycle, blockchain integration, and consumer verification — shipped and tested.

### Added

**Authentication & Security**
- Session-based authentication with secure httpOnly cookies (no localStorage)
- Web3 wallet sign-in via Sign-In With Ethereum (SIWE / EIP-4361) with one-time nonce protection
- Role-based access control: ADMIN, BRAND_ADMIN, OPERATOR, VIEWER — each brand scoped to its own data
- ERC-1271 Smart Wallet support (Coinbase passkey compatible)
- Wallet linking via EIP-191 signature
- GDPR-compliant data export (Art. 15) and right-to-erasure (Art. 17) endpoints
- CSRF protection, per-IP rate limiting, and versioned API endpoints

**Product Lifecycle**
- Product registry with full lifecycle state machine: DRAFT → MINTING → ACTIVE → TRANSFERRED / RECALLED
- GTIN validation and normalization per GS1 standard (14-digit, mod-10 check digit)
- Decentralized Identifier generation: `did:galileo:01:{gtin}:21:{serial}` format
- Product image upload with cloud storage integration
- QR code generation compliant with GS1 Digital Link specification
- Bulk CSV import with per-row validation (up to 500 products per batch)
- Batch minting of up to 100 DRAFT products in a single operation
- Product recall workflow
- Ownership transfer recorded after five checks (jurisdiction, blocklist, brand authorization, CPO contact, service center)

**Blockchain & Standards**
- GS1 Digital Link resolver returning JSON-LD Digital Product Passports
- JSON-LD output with `IndividualProduct` type, `galileo` and `gs1` context namespaces
- viem client configured for Base Sepolia with failover transport
- ERC-3643 Solidity interfaces with 722 contract tests (Foundry)
- `@galileo/shared` package: Zod schemas, GTIN validation utilities, DID generation, GS1 URL encoding, and 8 luxury product categories

**B2B Dashboard**
- Product list with filtering, sorting, and pagination
- Product creation form with real-time GTIN and serial number validation
- Product detail page with lifecycle controls (mint, transfer, recall)
- CSV import UI with drag-and-drop and per-row error reporting
- Audit log viewer with CSV/JSON export and date-range filtering
- GDPR self-service: data export and account deletion
- Brand onboarding wizard
- Web3 wallet connection (MetaMask, Rabby, Coinbase Smart Wallet via wagmi)

**Consumer Scanner PWA**
- QR code scanning via native Barcode Detection API with WASM fallback (ZXing)
- Product authenticity page with full provenance timeline
- Material composition display
- GS1 Digital Link deep-link routing (`/01/:gtin/21/:serial`)
- Offline support: previously scanned products cached locally
- In-app camera guidance for optimal scanning

**Observability & Reliability**
- Structured logging with automatic PII redaction
- Error tracking and alerting
- Health probes for database and blockchain connectivity
- Webhook system: outbox pattern, HMAC-SHA256 cryptographic signing, exponential backoff retry
- Append-only audit trail with actor anonymization on account deletion
- Multi-stage Docker image with health check
- CI pipeline: automated typecheck, lint, and test on every push

**Testing**
- 372 unit tests covering the API and shared library
- 9 end-to-end scenarios: authentication, product lifecycle, batch import, wallet sign-in, audit export, and transfer compliance
- Isolated test environment with a dedicated test database
