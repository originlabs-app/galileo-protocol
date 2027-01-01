# Galileo Luxury Standard v1.0.0

**Release Date:** 2026-05-05
**License:** Apache 2.0

---

## Overview

The Galileo Luxury Standard is an open, interoperable protocol for luxury product traceability on blockchain. This public release snapshot provides draft specifications for Digital Product Passports, identity management, permissioned token transfers, and regulatory preparation.

> **Status:** The Markdown specifications in this release are drafts. They have not been ratified by a Technical Steering Committee, whose seats are all vacant, and have not been independently audited or certified. Contract deployments are limited to the Base Sepolia test network.

> *Protecting brand heritage and human craftsmanship through a common interoperable language.*

---

## Highlights

### 🏛️ Neutral Governance
- Apache 2.0 license with patent grant
- Draft Charter providing for an 11-seat Technical Steering Committee (all seats are currently vacant)
- Anti-dominance rules planned in the Charter (max 2 seats per organization)
- 10-year deprecation sunset for luxury product longevity

### 🔐 Privacy-First Architecture
- Strict on-chain/off-chain data separation
- No direct identifiers on blockchain, designed to support GDPR compliance
- CRAB model designed to support the right to erasure
- Post-quantum cryptography migration path (2027-2029)

### 🏷️ Digital Product Passports
- Schemas designed to support ESPR 2024/1781
- JSON-LD format with GS1 integration
- Product-specific schemas (textile, leather, watch)
- Molecular signature extensions for material provenance

### 🪪 Decentralized Identity
- `did:galileo` method (W3C DID Core v1.0)
- ERC-3643 identity registry extensions
- 12 predefined claim topics for luxury domain
- W3C Verifiable Credentials 2.0 integration

### 💎 Permissioned Token Transfers
- ERC-3643 token standard extension
- Modular compliance architecture
- KYC/AML hooks specification and sanctions module designed for an external sanctions oracle
- 8-step transfer validation sequence

### 🔗 GS1 Resolver Integration
- Digital Link 1.6.0 URI syntax
- Context-aware routing (consumer, brand, regulator, service)
- RFC 9264 linkset responses
- JWT authentication with ONCHAINID verification

### 📋 Regulatory Preparation
- GDPR guide with erasure workflow
- MiCA guide for crypto-asset service provider requirements
- ESPR readiness checklist (obligations depend on the delegated act for each product group)

---

## What's Included

| Category | Count | Description |
|----------|-------|-------------|
| Governance docs | 6 core + 6 procedures | LICENSE, CHARTER, CODE_OF_CONDUCT, CONTRIBUTING, VERSIONING, NOTICE + TSC/membership procedures |
| Architecture specs | 4 | Hybrid model, crypto, DID method, DID document |
| Solidity interfaces | 17 | Token (3), Identity (5), Compliance (8), Infrastructure (1) |
| JSON schemas | 17 | DPP (4), Events (7), Extensions (5), Identity (1) |
| Resolver specs | 5 | GS1 URI, resolution, routing, access, linkset |
| Infrastructure specs | 4 | RBAC, audit, retention, sync |
| Compliance guides | 3 | GDPR, MiCA, ESPR |

---

## Getting Started

1. **Read the Charter**: Understand the proposed governance and participation rules
2. **Review Architecture** — Start with `hybrid-architecture.md`
3. **Explore Identity** — Study `DID-METHOD.md` and claim topics
4. **Implement DPP** — Use schemas in `specifications/schemas/dpp/`
5. **Integrate Resolver** — Follow `resolution-protocol.md`

---

## Standards Used

The specifications are designed against the following standards. These are design targets: no independent conformance test or certification has been carried out.

| Standard | Version | Use |
|----------|---------|-------------|
| W3C DID Core | v1.0 | Basis of the `did:galileo` method |
| W3C Verifiable Credentials | v2.0 | Credential data model |
| ERC-3643 (T-REX) | v4.1.3 | Extended by the Galileo interfaces |
| GS1 Digital Link | 1.6.0 | Product URI syntax |
| GS1 Conformant Resolver | 1.2.0 | Resolver design |
| EPCIS | 2.0 | Event schemas aligned with the EPCIS vocabulary |
| RFC 9264 (Linkset) | n/a | Linkset response format |

---

## Roadmap

### v1.x (Maintenance)
- Bug fixes and clarifications
- Additional product-specific schemas
- Implementation guidance updates

### v2.0 (Planned)
- Account Abstraction (ERC-4337)
- Gasless transactions
- Multi-chain support
- Cross-consortium bridges

---

## Contributing

We welcome contributions! See [CONTRIBUTING.md](../../CONTRIBUTING.md) for:
- RFC submission process
- Code of conduct
- DCO sign-off requirements

---

## License

```
Copyright 2026 Galileo Luxury Standard Contributors

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```

---

*Galileo Luxury Standard — Protecting Heritage Through Interoperability*
