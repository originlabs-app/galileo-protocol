# TSC Review Pack — Galileo Luxury Standard v1.0.0

**Prepared:** 2026-05-05
**For:** Technical Steering Committee, once constituted
**Status:** Template, not submitted to a vote

> No ratification has taken place. All eleven TSC seats are vacant ([MEMBERS.md](../../governance/tsc/MEMBERS.md)), and the Charter is a draft.

---

## Summary

This document lists the content of the Galileo Luxury Standard v1.0.0 draft specifications, to support a future review by the TSC. The standard describes an open, interoperable protocol for luxury product traceability on blockchain.

### Core Value

> *Protect brand heritage and human craftsmanship through a common interoperable language.*

### Standards Used

The specifications are designed against the following standards. No independent conformance assessment has been carried out.

| Standard | Version | Use |
|----------|---------|--------|
| W3C DID Core | v1.0 | Basis of the DID method |
| ERC-3643 (T-REX) | v4.1.3 | Extended by the contract interfaces |
| GS1 Digital Link | 1.6.0 | Product URI syntax |
| GS1 Resolver | 1.2.0 | Resolver design |
| EPCIS | 2.0 | Event schemas aligned with the vocabulary |
| W3C VC | 2.0 | Credential data model |

### Regulatory Preparation

| Regulation | Application | Document |
|------------|----------|--------|
| GDPR | Applies | Erasure design (CRAB model) and guide |
| MiCA 2023/1114 | Applies; transitional periods ended by 1 July 2026 | CASP and Travel Rule guide |
| ESPR 2024/1781 | Through delegated acts, by product group | DPP readiness checklist |

These documents support preparation. They do not establish compliance.

---

## Content Checklist

A checked item means that the document or file is present in the repository. It does not mean that the item has been approved.

### Governance

- [x] Apache 2.0 LICENSE with exact OSI text
- [x] NOTICE file with copyright attribution
- [x] DCO 1.1 sign-off requirement (not CLA)
- [x] CHARTER.md (draft) with TSC structure (11 seats, all vacant)
- [x] Anti-dominance rules (max 2 seats/org)
- [x] CODE_OF_CONDUCT.md (Contributor Covenant 2.1)
- [x] CONTRIBUTING.md with RFC process
- [x] VERSIONING.md with semver + 10-year sunset

### Architecture

- [x] hybrid-architecture.md (on-chain/off-chain boundary)
- [x] crypto-agility.md (PQC migration 2027-2029)
- [x] DID-METHOD.md (did:galileo specification)
- [x] DID-DOCUMENT.md (document schema)
- [x] On-chain/off-chain data boundary

### Data Models

- [x] DPP Core Schema (JSON-LD, designed to support ESPR)
- [x] Product-specific schemas (textile, leather, watch)
- [x] 6 lifecycle event schemas (EPCIS 2.0)
- [x] CBV vocabulary alignment
- [x] Molecular signature extensions

### Identity

- [x] IIdentityRegistry.sol (ERC-3643 extension)
- [x] IIdentityRegistryStorage.sol
- [x] ITrustedIssuersRegistry.sol
- [x] IClaimTopicsRegistry.sol (12 topics)
- [x] ONCHAINID specification
- [x] W3C Verifiable Credentials 2.0

### Token & Compliance

- [x] IGalileoToken.sol (ERC-3643 extension)
- [x] IModularCompliance.sol
- [x] 5 compliance modules (Brand, CPO, ServiceCenter, Sanctions, Jurisdiction)
- [x] 8-step transfer validation
- [x] KYC/AML hooks specification

### Resolver

- [x] digital-link-uri.md (GS1 1.6.0)
- [x] resolution-protocol.md (8-step algorithm)
- [x] context-routing.md (4 stakeholder roles)
- [x] access-control.md (JWT + ONCHAINID)
- [x] linkset-schema.json (RFC 9264)

### Infrastructure

- [x] rbac-framework.md (5 roles)
- [x] audit-trail.md (hash-chain + Merkle)
- [x] data-retention.md (GDPR/AML alignment)
- [x] hybrid-sync.md (event sourcing)

### Compliance Docs

- [x] gdpr-compliance.md (CRAB model)
- [x] mica-compliance.md (CASP guide)
- [x] espr-readiness.md (DPP checklist)

---

## Key Design Decisions

| Decision | Rationale | Reference |
|----------|-----------|-----------|
| Apache 2.0 (not GPL) | Patent grant, commercial adoption | LICENSE |
| DCO over CLA | Lower friction, Linux kernel model | CONTRIBUTING.md |
| ERC-3643 extension | Existing T-REX standard | `specifications/contracts/token/IGalileoToken.sol` |
| No PII on-chain | Supports the right to erasure (GDPR Article 17) | hybrid-architecture.md |
| 10-year deprecation | Luxury product longevity | VERSIONING.md |
| did:galileo method | GS1 integration, based on W3C DID Core | DID-METHOD.md |
| JWT-only regulators | Out-of-band verification | access-control.md |

---

## Consistency Fixes Included in v1.0.0

1. DID entity types extended (12 types)
2. Entity name length changed from {1,64} to {1,80}
3. GS1 to DID mapping table added
4. Case-sensitive serial number normalization
5. Controller ONCHAINID to DID resolution
6. Regulator JWT-only access documented
7. JSON Schema patterns aligned with the DID grammar

---

## Open Items for TSC

### Requires Legal Review

- [ ] Jurisdiction-specific compliance modules
- [ ] Export control mappings by country

### Deferred to v2

- Account abstraction
- Advanced secondary market features
- Multi-chain support

### TSC Decision Required

- [ ] Ratify v1.0.0 specification
- [ ] Decide on conformance and pilot criteria

---

## Voting Template

No vote has been held.

**Proposed resolution:** Ratify Galileo Luxury Standard v1.0.0

| Member | Vote | Date |
|--------|------|------|
| _______________ | ☐ Approve ☐ Reject | ______ |
| _______________ | ☐ Approve ☐ Reject | ______ |
| _______________ | ☐ Approve ☐ Reject | ______ |
| _______________ | ☐ Approve ☐ Reject | ______ |
| _______________ | ☐ Approve ☐ Reject | ______ |

**Quorum:** two-thirds of voting members, 8 of 11 (Charter Section 5.1)
**Threshold:** majority of members present (Charter Section 5.2)

---

*Template for a future TSC review, 2026-05-05*
