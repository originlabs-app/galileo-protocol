# Security — Galileo Protocol

## Authentication

### Session management
- **Tokens**: httpOnly cookies only — no localStorage, no memory storage
  - `__Host-galileo_at` — access token (15 min TTL, requires HTTPS + no Path in prod)
  - `__Secure-galileo_rt` — refresh token (7 day TTL)
- **Refresh token storage**: SHA-256 hash stored in DB (`User.refreshToken`), not plaintext
- **Token rotation**: old refresh token invalidated in same DB transaction (atomic)
- **Password hashing**: bcrypt, max 128 chars (DoS prevention), timing-safe comparison
- **Cookies** are not signed separately: they carry signed JWTs

### SIWE (Sign-In With Ethereum)
- One-time nonces (5-min TTL) — `GET /auth/siwe/nonce` → `POST /auth/siwe/verify`
- Nonce kept in API memory, invalidated on use (replay protection). A multi-instance deployment needs a shared store
- Validates `domain` and `origin` fields against the origins allowed in `CORS_ORIGIN`

### Wallet linking
- Nonce-protected EIP-191 signature flow — 5-min TTL
- `GET /auth/nonce` → sign → `POST /auth/link-wallet`

## Authorization (RBAC)

| Role | Capabilities |
|------|-------------|
| `ADMIN` | Audit log, webhooks, cross-brand access |
| `BRAND_ADMIN` | Products CRUD (create, mint, recall, transfer, batch), image upload, webhooks, audit export |
| `OPERATOR` | Product read, create and update, image upload, QR scan |
| `VIEWER` | Product read only |

**brandId scoping**: all product routes enforce `WHERE brandId = user.brandId`. Users with `brandId = null` get 403 unless ADMIN role.

ERC-1271 Smart Wallet verification for Coinbase Smart Wallet (passkey auth).

## CSRF protection

Custom header `X-Galileo-Client: true` required on all mutating requests (POST, PATCH, DELETE, PUT).
GET requests exempt by design. Dashboard sends header automatically via central API helper.

## Input validation

All Fastify endpoints validated via Zod schemas (no raw `any`):
- `name` ≤ 255 chars, `serialNumber` ≤ 20, `description` ≤ 2000, `brandName` ≤ 255
- GTIN: 13 or 14 digits with check digit validation (GS1 mod-10 algorithm)
- Category: strict enum (8 luxury categories)
- Scoped JSON body parser (no global content-type override)

## Secrets management

All secrets via env vars (see `docs/DEPLOYMENT.md`). Never committed. `apps/api/config.ts` validates
required env vars at startup with Zod.

## GDPR support

- `GET /auth/me/data`: Art. 15 data export (user, brand, products, webhooks, audit entries, events)
- `DELETE /auth/me/data`: Art. 17 erasure. Deletes the user, clears `ProductEvent.performedBy` and the place and browser of the user's verifications, and removes the user ID and IP address from the user's `AuditLog` entries. Access tokens are refused once the account no longer exists
- Pino redaction of credentials and email in structured logs; the client IP address is logged
- No direct identifiers on-chain; wallet addresses are on-chain

## Transfer compliance

The API runs 5 compliance modules before a product transfer:
1. Jurisdiction validation (only when the caller declares a jurisdiction)
2. Sanctions screening (extension point: no list is connected)
3. Brand authorization
4. CPO (Certified Pre-Owned) contact check (does not verify that the product was certified)
5. Service center authorization

## Webhook security

- HMAC-SHA256 payload signing on all webhook deliveries
- Public HTTPS targets only; redirects are not followed
- Exponential backoff retry (outbox pattern)
- Subscriptions managed by BRAND_ADMIN (own brand) and ADMIN

## Concurrency

Optimistic concurrency on mint: `updateMany WHERE status=DRAFT` → atomic 409 on race condition.
Prevents double-minting.
