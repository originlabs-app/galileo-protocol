# Data Protection Impact Assessment (DPIA) Template: Galileo Protocol

> **Template, not a completed assessment.** No DPIA has been completed for Galileo Protocol on the basis of this document. It lists processing activities and technical measures found in this repository, and indicates the sections that a controller must complete.
>
> The structure follows GDPR Articles 35 and 36. EDPB Guidelines 02/2025 on the processing of personal data through blockchain technologies (version 1.1, adopted on 8 April 2025 for public consultation) provide additional guidance for blockchain use.

**How to use this template:**

- Text marked _To be completed_ must be supplied by the controller, with the advice of its data protection officer where one is designated.
- Risk levels are given for illustration. Each controller must assess likelihood, severity and residual risk for its own deployment.
- The description of technical measures refers to the code in this repository. It must be checked against the version and configuration actually deployed.

---

## 1. Systematic Description of Processing

### 1.1 Nature of Processing

Galileo Protocol is a digital product passport (DPP) platform for the luxury goods industry. It enables brands to create verifiable digital identities for physical products, track their lifecycle (creation, minting, transfer, recall), and allow consumers to verify product authenticity.

### 1.2 Scope of Processing

| Data Category | Personal Data Elements | Data Subjects | Retention in the Reference Code |
|---------------|----------------------|---------------|-----------|
| Account data | Email address, bcrypt-hashed password | Brand administrators, operators, viewers | Until account deletion |
| Wallet data | Ethereum wallet address (pseudonymous) | Users who link a wallet, recipients of product transfers | Account wallet: until account deletion. Transfer recipient: kept with the product record and on-chain |
| Session data | JWT access and refresh tokens (httpOnly cookies) | Authenticated users | Access: 15 minutes. Refresh: 7 days |
| Audit trail | Actor (user ID), IP address, action, resource | Users performing mutations | No automatic deletion |
| Product events | performedBy (user ID, nullable) | Users who create, update, mint, transfer or verify products | No automatic deletion |
| Error tracking | Error context, if Sentry is enabled | Users whose request triggers an error | Set by the Sentry configuration |

### 1.3 Context of Processing

- **Controller**: _To be completed: legal entity name and contact details._
- **Processor(s)**: see Section 6.
- **Purpose**: product authenticity verification, supply chain traceability, anti-counterfeiting for luxury goods.
- **Legal basis**: _To be completed for each processing activity._ The following bases can serve as a starting point:
  - Account data: contractual necessity (Art. 6(1)(b))
  - Audit trail: legitimate interest (Art. 6(1)(f)), subject to a balancing test
  - Wallet linking: consent (Art. 6(1)(a)) or contractual necessity (Art. 6(1)(b))

### 1.4 Data Flows

```
User (browser)
  |
  |-- HTTPS --> Dashboard (Next.js)
  |               |-- API calls --> API (Fastify)
  |                                   |-- Read/Write --> PostgreSQL
  |                                   |-- Upload --> R2/S3 (product images)
  |                                   |-- Mint/Transfer --> Base Sepolia test network
  |
  |-- HTTPS --> Scanner PWA (Next.js)
                  |-- Verify --> API (Fastify)
```

### 1.5 On-Chain Data (Blockchain)

**Design rule**: direct identifiers such as names, email addresses and postal addresses are never written on-chain. The blockchain contains:
- Decentralized Identifiers (DIDs), GTINs and serial numbers, which identify products
- Token metadata and compliance configuration
- Wallet addresses of token holders and transaction signers
- Identity registry entries, which link a wallet address to an identity contract and a country code

Wallet addresses and identity registry entries can be personal data when they can be linked to a natural person (see Risk R3). On-chain data cannot be erased.

---

## 2. Assessment of Necessity and Proportionality

### 2.1 Purpose Limitation

| Data Element | Purpose | Points to Assess |
|-------------|---------|------------------------|
| Email | Account identification | Wallet-only sign-in (SIWE) is also available |
| Password hash | Authentication | Passkeys are not implemented |
| Wallet address | On-chain product ownership, SIWE login | Linking a wallet to an account is optional |
| IP address (audit) | Fraud detection, abuse prevention | _To be completed: retention or anonymization period._ |
| performedBy (events) | Product lifecycle attribution | Nullable, to allow anonymous verification |

### 2.2 Data Minimization

Measures present in the reference code:
- **Password**: only a bcrypt hash is stored (cost factor 12)
- **Refresh token**: stored as a SHA-256 hash, never in clear text
- **Product events**: `performedBy` is nullable
- **Audit log**: the actor is stored as a user ID, without a relation to the user record
- **On-chain**: no direct identifiers, see Section 1.5

### 2.3 Storage Limitation

| Data | Retention in the Reference Code | Retention Decided by the Controller |
|------|------------------|----------------|
| User accounts | Until deletion request | _To be completed_ |
| Refresh tokens | 7 days | _To be completed_ |
| Audit logs | No automatic deletion; user ID and IP address removed on account erasure | _To be completed_ |
| Product events | No automatic deletion | _To be completed_ |
| On-chain data | Permanent | _To be completed: justification for wallet addresses and registry entries._ |

---

## 3. Assessment of Risks to Rights and Freedoms

### Risk Matrix

Likelihood, severity and level are illustrative values to be reviewed by the controller.

| ID | Risk | Likelihood | Severity | Level | Related Measures |
|----|------|-----------|----------|-------|------------|
| R1 | Unauthorized access to user accounts | Medium | High | High | M1-M4 |
| R2 | Personal data leakage through logs or error messages | Low | Medium | Medium | M5-M6, M16 |
| R3 | Linkability of a wallet address to a real identity | Medium | Medium | Medium | M7 |
| R4 | Data breach of the PostgreSQL database | Low | High | Medium | M8-M9 |
| R5 | Cross-brand data exposure through filtering | Low | High | Medium | M10 |
| R6 | Incomplete erasure (data remnants) | Medium | Medium | Medium | M11-M12 |
| R7 | Insider threat (ADMIN role abuse) | Low | High | Medium | M13 |
| R8 | Session hijacking via cookie theft | Low | High | Medium | M14-M15 |

### R1: Unauthorized Account Access
- **Scenario**: brute-force login, credential stuffing, stolen credentials
- **Impact**: access to product management and brand data

### R2: Personal Data Leakage in Logs
- **Scenario**: email, password or tokens logged by mistake
- **Impact**: exposure of personal data to log aggregation systems

### R3: Wallet Address Linkability
- **Scenario**: wallet address linked to a real identity through exchange KYC, ENS, social media or the identity registry
- **Impact**: pseudonymous on-chain activity becomes attributable
- _To be completed: assessment of wallet addresses and registry entries as personal data in the intended deployment._

### R4: Database Breach
- **Scenario**: SQL injection, misconfigured access, compromised credentials
- **Impact**: exposure of emails, hashed passwords and wallet addresses

### R5: Cross-Brand Data Exposure
- **Scenario**: a BRAND_ADMIN accesses another brand's products through API manipulation
- **Impact**: disclosure of commercial information

### R6: Incomplete Erasure
- **Scenario**: personal data remains after `DELETE /auth/me/data`, in particular logs, backups and on-chain data
- **Impact**: erasure request not fully honoured (GDPR Art. 17)

### R7: Insider Threat
- **Scenario**: an ADMIN user exports or modifies data beyond legitimate need
- **Impact**: data misuse

### R8: Session Hijacking
- **Scenario**: theft of authentication cookies
- **Impact**: account takeover

---

## 4. Measures to Address Risks

The measures below are present in the reference code. Their effectiveness must be verified for each deployment.

### M1: Rate Limiting (R1)
- Global rate limit per client IP, with stricter limits on login, registration and token routes
- Implementation: `apps/api/src/plugins/rate-limit.ts`

### M2: Password Security (R1)
- bcrypt with cost factor 12: `apps/api/src/utils/password.ts`
- Hash comparison also performed for unknown accounts, to limit user enumeration: `apps/api/src/routes/auth/login.ts`

### M3: Role-Based Authorization (R1, R5, R7)
- Roles: ADMIN, BRAND_ADMIN, OPERATOR, VIEWER
- Implementation: `apps/api/src/middleware/rbac.ts`

### M4: CSRF Protection (R1, R8)
- `X-Galileo-Client` header checked on mutating requests
- Implementation: `apps/api/src/middleware/csrf.ts`

### M5: Redaction in Logs (R2)
- Serializers limit the logged request fields to method, URL, hostname and IP address
- Redaction paths for credentials, cookies, password and email
- Implementation: `apps/api/src/server.ts`

### M6: Audit Body Sanitization (R2)
- `password`, `passwordHash`, `refreshToken`, `email`, `message` and `signature` are redacted in audit metadata
- Implementation: `apps/api/src/plugins/audit.ts`

### M7: No Direct Identifiers On-Chain (R3)
- See Section 1.5
- _To be completed: information given to users before a wallet address is used on-chain._

### M8: Input Validation (R4)
- Request bodies validated with Zod schemas
- Database access through Prisma parameterized queries

### M9: Security Headers (R4, R8)
- Content Security Policy, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and HSTS in production
- Implementation: `apps/api/src/plugins/security-headers.ts`

### M10: Brand Scoping (R5)
- Product access limited to the brand of the authenticated user, except for ADMIN
- Implementation: `apps/api/src/routes/products/`

### M11: Data Export, GDPR Article 15 (R6)
- `GET /auth/me/data` returns the account, brand, products, webhooks, audit entries and events linked to the user (audit entries and events limited to the 1,000 most recent)
- Implementation: `apps/api/src/routes/auth/data-export.ts`

### M12: Data Erasure, GDPR Article 17 (R6)
- `DELETE /auth/me/data` deletes the user record and sets `performedBy` to null in product events
- In the user's audit entries, the user ID and the IP address are set to null. Metadata is emptied for authentication actions and for any entry that quotes the account email
- The erasure request itself is logged without actor, IP address or request body
- Request logs and backups are outside the scope of this route
- _To be completed: retention of request logs and backups, and how erasure is applied to them._
- Implementation: `apps/api/src/routes/auth/data-erasure.ts`

### M13: Audit Trail (R7)
- Successful mutations are logged with actor, action, resource, metadata, IP address and timestamp
- Export endpoint: `GET /audit-log/export` (CSV or JSON)
- A failure to write an audit entry does not block the request
- Implementation: `apps/api/src/plugins/audit.ts`

### M14: Cookie Security (R8)
- httpOnly cookies, `SameSite=Lax`, and `Secure` in production
- `__Host-` prefix for the access cookie and `__Secure-` prefix for the refresh cookie in production
- Implementation: `apps/api/src/utils/cookies.ts`

### M15: Token Security (R8)
- Access tokens valid for 15 minutes, refresh tokens for 7 days
- Refresh token rotation, with the current token hashed in the database
- Implementation: `apps/api/src/routes/auth/refresh.ts`, `apps/api/src/utils/token-hash.ts`

### M16: Error Tracking (R2)
- Sentry is disabled unless `SENTRY_DSN` is set
- _To be completed: review of the Sentry data scrubbing configuration._
- Implementation: `apps/api/src/plugins/sentry.ts`

---

## 5. Involvement of Stakeholders

### 5.1 Data Subjects

- Export and erasure endpoints are available to authenticated users (see M11 and M12)
- Linking a wallet to an account is optional
- _To be completed: privacy notice, and the views of data subjects or their representatives where appropriate (Art. 35(9))._

### 5.2 Data Protection Officer

- _To be completed: designation and contact details, if a DPO is required or appointed._
- _To be completed: advice of the DPO on this assessment (Art. 35(2))._

### 5.3 Supervisory Authority

- _To be completed: competent or lead supervisory authority._
- Prior consultation is required if the residual risk remains high after mitigation (Art. 36).

---

## 6. Processors and Infrastructure

The services below are supported by the reference code. The list must be replaced by the providers actually used.

| Service | Role | Data Processed | Location | Transfer Mechanism |
|-------------|---------|---------------|----------|----------|
| PostgreSQL hosting provider | Database hosting | All application data | _To be completed_ | _To be completed_ |
| Front-end hosting provider | Dashboard and scanner hosting | IP address, technical logs | _To be completed_ | _To be completed_ |
| Object storage (Cloudflare R2, AWS S3 or compatible) | Product image storage | Product images | _To be completed_ | _To be completed_ |
| Sentry (optional) | Error tracking | Error context | _To be completed_ | _To be completed_ |
| Base network | Public blockchain | Wallet addresses, product identifiers, registry entries | Distributed across nodes worldwide | _To be completed_ |

_To be completed: data processing agreements (Art. 28) with each processor._

---

## 7. Monitoring and Review

### 7.1 Review Schedule

_To be completed by the controller._ A review is recommended at least in the following cases:
- New data processing activity, processor or significant feature
- Data breach or security incident
- Change of legal basis or of data location

### 7.2 Metrics to Monitor

| Metric | Source | Threshold |
|--------|--------|-----------|
| Rejected login attempts | API logs | _To be completed_ |
| Erasure requests | Audit log | _To be completed_ |
| Cross-brand access attempts (403 responses) | API logs | _To be completed_ |
| Data export requests | API logs | _To be completed_ |

### 7.3 Changes Requiring an Update

- New categories of personal data
- New processor or data sharing arrangement
- Transfer to a new jurisdiction
- Database change adding personal data columns
- New authentication method, such as passkeys
- Move from a test network to a production network

---

## 8. Conclusion and Residual Risk

### 8.1 Residual Risks

| Risk | Residual Level | Justification |
|------|---------------|--------|
| R1 to R8 | _To be completed_ | _To be completed_ |

### 8.2 Decision

_To be completed: decision on whether the processing can proceed, name and role of the decision maker, date, and whether prior consultation under Article 36 is needed._

---

## Appendix A: Legal References

- GDPR Articles 35 and 36 (DPIA and prior consultation)
- GDPR Article 6 (Lawfulness of processing)
- GDPR Article 15 (Right of access)
- GDPR Article 17 (Right to erasure)
- GDPR Article 25 (Data protection by design and by default)
- GDPR Article 28 (Processor obligations)
- GDPR Articles 44-49 (International transfers)
- EDPB Guidelines 02/2025 on the processing of personal data through blockchain technologies

## Appendix B: Document History

| Version | Date | Changes |
|---------|------|---------|
| 0.1 | 2026-03-10 | Initial template |
| _To be completed_ | _To be completed_ | Assessment completed by the controller |
