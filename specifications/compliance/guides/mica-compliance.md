# MiCA/CASP Compliance Implementation Guide

**Version:** 1.0.0
**Status:** Draft
**Last Updated:** 2026-02-01
**Specification ID:** GGUIDE-COMPLIANCE-002

> **Note:** This guide is a draft and is not legal advice. Whether an adopter needs authorization, and whether a given token falls within MiCA, must be assessed case by case.
>
> **Implementation status:** The Travel Rule, off-chain screening and wallet verification code in this guide is illustrative. `contracts/src` contains the identity registry and the compliance modules, not a Travel Rule messaging component.

---

## Table of Contents

1. [Overview](#1-overview)
2. [Timeline and Key Deadlines](#2-timeline-and-key-deadlines)
3. [CASP Authorization Requirements](#3-casp-authorization-requirements)
4. [Travel Rule Implementation (TFR 2023/1113)](#4-travel-rule-implementation-tfr-20231113)
5. [Self-Hosted Wallet Verification](#5-self-hosted-wallet-verification)
6. [AML Integration](#6-aml-integration)
7. [Jurisdiction-Specific Timeline Matrix](#7-jurisdiction-specific-timeline-matrix)
8. [Implementation Checklist](#8-implementation-checklist)
9. [Common Pitfalls](#9-common-pitfalls)
10. [Regulatory References](#10-regulatory-references)

---

## 1. Overview

### 1.1 Purpose

This guide maps the Galileo Luxury Standard specification to MiCA (Markets in Crypto-Assets) CASP authorization requirements, to help adopters assess and prepare for EU crypto-asset regulations.

### 1.2 Key Regulations

| Regulation | Citation | Scope |
|------------|----------|-------|
| **MiCA** | Regulation (EU) 2023/1114 | Crypto-asset framework |
| **TFR** | Regulation (EU) 2023/1113 | Transfer of Funds (Travel Rule) |
| **5AMLD/6AMLD** | Directive (EU) 2018/843, 2024/1640 | Anti-money laundering |
| **DORA** | Regulation (EU) 2022/2554 | Digital operational resilience |

### 1.3 Key Deadline

> **July 1, 2026:** latest end of the transitional regime for existing providers (MiCA Article 143(3))

Since that date, providing crypto-asset services in the EU requires an authorization under Article 63, or the status of an entity allowed under Article 60. For infringements of the service provider rules (Articles 59, 60, 64 and 65 to 83), Article 111 provides for maximum administrative fines for legal persons of at least **5% of total annual turnover** or the fixed amount it sets.

### 1.4 Galileo Relevance

MiCA does not apply to crypto-assets that are unique and not fungible with other crypto-assets (Article 2(3)); recital 10 mentions product guarantees as an example. A Galileo token represents one product, so it may fall outside MiCA. This depends on the actual characteristics and use of the token. Adopters facilitating token transfers MUST assess whether the exclusion applies and, if not, whether CASP authorization is required. The rest of this guide applies to adopters within scope.

---

## 2. Timeline and Key Deadlines

### 2.1 MiCA Implementation Timeline

```
2023-06-29    MiCA enters into force
     |
2024-06-30    Titles III and IV apply (asset-referenced and e-money tokens)
     |
2024-12-30    MiCA applies in full
     |
2024-12-30    TFR 2023/1113 applies (Travel Rule)
     |
2026-07-01    Latest end of national transitional periods for existing CASPs
```

### 2.2 Transitional Provisions

MiCA Article 143(3) allowed providers operating under applicable law before 30 December 2024 to continue until 1 July 2026, or until they were granted or refused an authorization, whichever came first. Member States could shorten this period or decide not to apply it. The transitional regime has therefore ended in every Member State.

### 2.3 DORA Integration

The Digital Operational Resilience Act (DORA) requirements apply from **January 17, 2025**:

- ICT risk management framework
- ICT incident reporting
- Digital operational resilience testing
- Third-party risk management

**Recommendation:** CASPs must comply with both MiCA and DORA simultaneously.

---

## 3. CASP Authorization Requirements

### 3.1 CASP Services Under MiCA

MiCA defines ten categories of crypto-asset services. Galileo adopters should assess applicability:

| Service | MiCA Article | Galileo Relevance |
|---------|--------------|-------------------|
| Custody and administration | Art. 75 | Potentially - Token custody |
| Operation of trading platform | Art. 76 | Potentially - Secondary market |
| Exchange for funds | Art. 77 | Potentially - Primary sales |
| Exchange for other crypto-assets | Art. 77 | Potentially |
| Execution of orders | Art. 78 | Potentially |
| Placing of crypto-assets | Art. 79 | Potentially - Token minting |
| Reception/transmission of orders | Art. 80 | Potentially |
| Advice | Art. 81 | No |
| Portfolio management | Art. 81 | No |
| Transfer services | Art. 82 | Potentially - Ownership transfers |

### 3.2 Galileo Component Mapping

| MiCA Requirement | MiCA Article | Galileo Component | Implementation |
|------------------|--------------|-------------------|----------------|
| Customer identification | Art. 68(8), Directive (EU) 2015/849 | IGalileoIdentityRegistry | ONCHAINID claims from trusted issuers |
| Travel Rule data | TFR Art. 14-16 | kyc-hooks.md Section 9 | KYC claims contain originator/beneficiary |
| AML screening | Art. 68(8) | aml-screening.md | Chainalysis Oracle + off-chain API |
| Transaction records | Art. 68(9) | audit-trail.md | Retention per data-retention.md (5 years minimum) |
| Capital requirements | Art. 67 | N/A (business requirement) | EUR 50k-150k depending on service |
| Governance | Art. 59(2), 68 | N/A (organizational) | EU presence + EU-resident director |

### 3.3 Capital Requirements

Permanent minimum capital under MiCA Annex IV:

| Class | Services | Minimum Capital |
|-------|----------|-----------------|
| Class 1 | Execution of orders, placing, transfer services, reception and transmission of orders, advice, portfolio management | EUR 50,000 |
| Class 2 | Class 1 services, custody and administration, exchange for funds or for other crypto-assets | EUR 125,000 |
| Class 3 | Class 2 services, operation of a trading platform | EUR 150,000 |

**Note:** Article 67 requires prudential safeguards equal to the higher of this amount and one quarter of the fixed overheads of the preceding year. They may take the form of own funds, an insurance policy or a comparable guarantee.

### 3.4 Governance Requirements

| Requirement | Specification |
|-------------|---------------|
| EU presence | Registered office in an EU Member State |
| EU director | At least one director resident in EU |
| Good repute | Management body members must have good repute |
| Knowledge/expertise | Adequate knowledge, skills, experience |
| Time commitment | Sufficient time for responsibilities |
| Policies | Written policies for all MiCA-required areas |
| Segregation | Segregation of client assets |

---

## 4. Travel Rule Implementation (TFR 2023/1113)

### 4.1 Overview

The Transfer of Funds Regulation (TFR) 2023/1113 implements FATF Recommendation 16 (Travel Rule) in the EU with **stricter requirements** than FATF.

**Critical:** There is **NO de minimis threshold** for CASP-to-CASP transfers in the EU.

| Transfer Type | Threshold | TFR Requirement |
|---------------|-----------|-----------------|
| CASP to CASP | **None** | Full originator + beneficiary data required |
| CASP to self-hosted address | None for data; EUR 1,000 for the ownership check | Originator and beneficiary data obtained and held (Art. 14(5)) |
| Self-hosted address to CASP | None for data; EUR 1,000 for the ownership check | Originator and beneficiary data obtained and held (Art. 16) |

### 4.2 Required Data Fields

#### Originator Data (TFR Article 14(1))

| Field | Required | Source in Galileo |
|-------|----------|-------------------|
| Full name | Yes | KYC claim: `credentialSubject.name` |
| Account number (wallet address) | Yes | Sender wallet address |
| Address with country, official personal document number and customer identification number OR date and place of birth | One of the two sets | KYC claim: multiple fields |

#### Beneficiary Data (TFR Article 14(2))

| Field | Required | Source in Galileo |
|-------|----------|-------------------|
| Full name | Yes | KYC claim: `credentialSubject.name` |
| Account number (wallet address) | Yes | Receiver wallet address |

The current LEI, or an equivalent official identifier, is added where it exists and is provided by the originator.

### 4.3 KYC Hook Integration

The Travel Rule data is retrieved from ONCHAINID claims via `IGalileoIdentityRegistry`:

**Reference:** `specifications/compliance/kyc-hooks.md` Section 9

```solidity
/**
 * @notice Get Travel Rule data from identity claims
 * @param _address The party address
 * @param kycIssuer Trusted issuer whose KYC claim is read
 * @return originatorData Encoded originator/beneficiary data
 */
function getTravelRuleData(address _address, address kycIssuer)
    external view returns (bytes memory originatorData)
{
    IIdentity identity = identityRegistry.identity(_address);

    // Retrieve the KYC claim issued by a given trusted issuer (ERC-735)
    uint256 kycTopic = GalileoClaimTopics.KYC_BASIC;
    bytes32 claimId = keccak256(abi.encode(kycIssuer, kycTopic));
    (, , , , bytes memory claimData, ) = identity.getClaim(claimId);

    // Claim data contains hash and URI for off-chain retrieval
    // (vcHash, vcURI) = abi.decode(claimData, (bytes32, string))
    return claimData;
}
```

### 4.4 Code Example: Travel Rule Data Retrieval

```typescript
// travel-rule-data.ts
// Reference: kyc-hooks.md Section 9

interface TravelRuleData {
  originator: {
    name: string;
    accountNumber: string; // Wallet address
    address?: string;
    nationalId?: string;
    dateOfBirth?: string;
    placeOfBirth?: string;
    customerId?: string;
  };
  beneficiary: {
    name: string;
    accountNumber: string;
  };
}

// ERC-735 claim ID: keccak256(abi.encode(issuer, topic))
function kycClaimId(issuer: string): string {
  return ethers.keccak256(
    ethers.AbiCoder.defaultAbiCoder().encode(
      ['address', 'uint256'],
      [issuer, KYC_BASIC_TOPIC]
    )
  );
}

async function getTravelRuleDataFromClaims(
  senderAddress: string,
  receiverAddress: string,
  kycIssuer: string
): Promise<TravelRuleData> {
  // The registry returns the address of each ONCHAINID contract
  const senderIdentity = identityContract(await identityRegistry.identity(senderAddress));
  const receiverIdentity = identityContract(await identityRegistry.identity(receiverAddress));

  // Get KYC claim data (content stored off-chain, referenced by hash)
  const claimId = kycClaimId(kycIssuer);
  const { data: senderClaimHash } = await senderIdentity.getClaim(claimId);
  const { data: receiverClaimHash } = await receiverIdentity.getClaim(claimId);

  // Retrieve full claim content from off-chain storage
  const senderClaim = await fetchClaimContent(senderClaimHash);
  const receiverClaim = await fetchClaimContent(receiverClaimHash);

  return {
    originator: {
      name: senderClaim.credentialSubject.name,
      accountNumber: senderAddress,
      address: senderClaim.credentialSubject.address,
      nationalId: senderClaim.credentialSubject.nationalId,
      dateOfBirth: senderClaim.credentialSubject.dateOfBirth,
      placeOfBirth: senderClaim.credentialSubject.placeOfBirth,
      customerId: senderClaim.credentialSubject.customerId
    },
    beneficiary: {
      name: receiverClaim.credentialSubject.name,
      accountNumber: receiverAddress
    }
  };
}

// Assemble Travel Rule message for counterparty
async function prepareTravelRuleMessage(
  from: string,
  to: string,
  amount: bigint,
  tokenAddress: string, // One GalileoToken contract per product
  kycIssuer: string
): Promise<TravelRuleMessage> {
  const data = await getTravelRuleDataFromClaims(from, to, kycIssuer);

  return {
    transactionId: generateTransactionId(),
    transferDate: new Date().toISOString(),
    transferAmount: amount.toString(),
    assetType: 'PRODUCT_TOKEN',
    assetIdentifier: tokenAddress,
    originator: data.originator,
    beneficiary: data.beneficiary,
    originatingVASP: GALILEO_VASP_ID,
    beneficiaryVASP: await resolveBeneficiaryVASP(to)
  };
}
```

### 4.5 Travel Rule Verification Flow

```
PRE-TRANSFER
|
+-> 1. Retrieve sender identity from registry
|       identity(senderAddress) -> ONCHAINID address
|
+-> 2. Retrieve receiver identity from registry
|       identity(receiverAddress) -> ONCHAINID address
|
+-> 3. Verify both have KYC claims with Travel Rule data
|       batchVerify(address, [KYC_BASIC]) -> true
|
+-> 4. If value >EUR 10,000: verify KYC_ENHANCED claims
|
+-> 5. Assemble TravelRuleData structure
|
+-> 6. Exchange data with counterparty CASP (TRISA/OpenVASP)
|
+-> 7. Execute transfer

POST-TRANSFER
|
+-> 8. Record claim references (proposed TravelRuleTransfer event)
|
+-> 9. Store Travel Rule message in audit trail
|
+-> 10. Retain for 5 years per TFR requirements
```

### 4.6 High-Value Transfer Handling

For transfers exceeding EUR 10,000, Galileo recommends additional checks (the threshold is a Galileo policy choice):

| Requirement | Implementation |
|-------------|----------------|
| Enhanced KYC | Verify `KYC_ENHANCED` claim topic |
| Source of funds | Verify `credentialSubject.sourceOfFunds` |
| Manual review flag | Flag transaction for compliance review |
| Travel Rule exchange | Ensure message exchange before execution |

The following event is a proposal; it is not emitted by `contracts/src`:

```solidity
event HighValueTransfer(
    address indexed from,
    address indexed to,
    uint256 amount,
    bytes32 senderClaimHash,
    bytes32 receiverClaimHash,
    uint256 timestamp
);
```

---

## 5. Self-Hosted Wallet Verification

### 5.1 TFR Requirements (Articles 14(5) and 16)

For transfers >EUR 1,000 involving self-hosted (unhosted) wallets:

| Direction | CASP Obligation |
|-----------|-----------------|
| CASP -> Self-hosted | Take adequate measures to assess whether the address is owned or controlled by the originator |
| Self-hosted -> CASP | Take adequate measures to assess whether the address is owned or controlled by the beneficiary |

### 5.2 Verification Methods

| Method | Description | Galileo Support |
|--------|-------------|-----------------|
| Signature verification | Customer signs message with wallet | Off-chain check, then `registerIdentity()` by an agent |
| Micro-transaction | Small test transfer | Off-chain procedure, outside GalileoToken |
| Hardware wallet proof | Device attestation | Custom implementation |

### 5.3 Implementation Pattern

```typescript
async function verifyWalletOwnership(
  walletAddress: string,
  customerIdentity: string, // ONCHAINID contract address
  countryCode: number       // ISO 3166-1 numeric
): Promise<OwnershipProof> {
  // Generate challenge
  const challenge = generateChallenge();

  // Request signature from customer
  const signature = await requestCustomerSignature(walletAddress, challenge);

  // Verify signature matches wallet address
  const recoveredAddress = ethers.verifyMessage(challenge, signature);

  if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
    throw new Error('Wallet ownership verification failed');
  }

  // Link wallet to customer identity (caller must hold AGENT_ROLE)
  await identityRegistry.registerIdentity(
    walletAddress,
    customerIdentity,
    countryCode
  );

  return {
    walletAddress,
    verifiedAt: new Date(),
    method: 'SIGNATURE',
    challengeHash: keccak256(challenge)
  };
}
```

---

## 6. AML Integration

### 6.1 MiCA AML Requirements

MiCA Article 68(8) requires CASPs to have effective procedures to comply with national law transposing Directive (EU) 2015/849 (as amended). The detailed obligations come from that framework, not from MiCA itself:

| Requirement | Reference | Galileo Implementation |
|-------------|----------------|------------------------|
| Customer due diligence | Directive (EU) 2015/849 | KYC claims via ONCHAINID |
| Transaction monitoring | Directive (EU) 2015/849 | On-chain events + off-chain analytics |
| Sanctions screening | EU restrictive measures | Chainalysis Oracle + TRM Labs |
| Suspicious activity reporting | Directive (EU) 2015/849 | SAR workflow (off-chain) |
| Record keeping | MiCA Art. 68(9), Directive (EU) 2015/849 Art. 40 | 5-year retention per data-retention.md |

### 6.2 Sanctions Screening Integration

**Reference:** `specifications/compliance/aml-screening.md`

```
Transfer Request
      |
      v
+---------------------+
| Layer 1: On-Chain   |
| Chainalysis Oracle  |
| (Real-time)         |
+---------------------+
      |
      +-> Sanctioned? YES -> BLOCK
      |
      +-> NO
           |
           v
+---------------------+
| Layer 2: Off-Chain  |
| TRM Labs / Elliptic |
| (If >EUR 10,000)    |
+---------------------+
      |
      +-> Risk Score > 70 -> BLOCK
      |
      +-> Risk Score 31-70 -> FLAG + ALLOW
      |
      +-> Risk Score 0-30 -> ALLOW
           |
           v
     Transfer Executed
```

### 6.3 Risk Scoring Thresholds

| Score Range | Risk Level | Action | Review Cadence |
|-------------|------------|--------|----------------|
| 0-30 | Low | Automatic approval | Annual |
| 31-50 | Medium-Low | Enhanced monitoring | Quarterly |
| 51-70 | Medium-High | Manual review required | Monthly |
| 71-85 | High | Senior review required | Before each tx |
| 86-100 | Critical | Block + escalate | Immediate |

---

## 7. Jurisdiction-Specific Timeline Matrix

### 7.1 EU Member State Deadlines

National transitional periods differed in length and ended on 1 July 2026 at the latest. No Member State can apply the transitional regime after that date. The authorization is granted by the competent authority of the home Member State:

| Jurisdiction | Competent authority |
|--------------|---------------------|
| **Netherlands** | AFM/DNB |
| **Germany** | BaFin |
| **France** | AMF |
| **Italy** | CONSOB/Banca d'Italia |
| **Spain** | CNMV |
| **Ireland** | CBI |
| **Luxembourg** | CSSF |
| **Portugal** | CMVM/Banco de Portugal |
| **Belgium** | FSMA |
| **Austria** | FMA |
| **Malta** | MFSA |
| **Estonia** | FSA |
| **Lithuania** | Bank of Lithuania |

### 7.2 Recommendation

> **Assess the need for a MiCA authorization before offering any service in scope.**

Reasons:
1. No transitional regime remains available
2. Processing times vary between competent authorities
3. An authorization granted in one Member State can be used across the EU (passporting)

### 7.3 NCA Contact Points

| Jurisdiction | NCA | Information |
|--------------|-----|-------------|
| Netherlands | AFM | https://www.afm.nl/en/sector/cryptopartijen |
| Germany | BaFin | See the BaFin website |
| France | AMF | See the AMF website |
| Italy | CONSOB | See the CONSOB website |

---

## 8. Implementation Checklist

### 8.1 Identity and KYC

| # | Requirement | Regulation | Verification | Galileo Reference |
|---|-------------|------------|--------------|-------------------|
| 1 | Identity Registry deployed | MiCA Art. 68(8) | Deployment verification | IGalileoIdentityRegistry |
| 2 | Trusted KYC issuers configured | MiCA Art. 68(8) | Registry configuration | IClaimTopicsRegistry |
| 3 | KYC claims include Travel Rule fields | TFR Art. 14 | Claim schema validation | kyc-hooks.md S5.3 |
| 4 | KYC_BASIC claim topic active | MiCA Art. 68(8) | Topic registration | GalileoClaimTopics |
| 5 | KYC_ENHANCED claim topic active | MiCA Art. 68(8) | Topic registration | GalileoClaimTopics |

**Checklist:**
- [ ] 1. IGalileoIdentityRegistry deployed and configured
- [ ] 2. Claim Topics Registry populated with KYC/KYB topics
- [ ] 3. Trusted Issuers Registry configured with KYC providers
- [ ] 4. KYC claims contain Travel Rule required fields
- [ ] 5. Enhanced KYC for high-value threshold configured

### 8.2 Travel Rule

| # | Requirement | Regulation | Verification | Galileo Reference |
|---|-------------|------------|--------------|-------------------|
| 6 | No threshold for CASP-to-CASP | TFR Art. 14 | Transfer hook logic | compliance-module.md |
| 7 | EUR 1,000 threshold for self-hosted | TFR Art. 14 | Threshold configuration | kyc-hooks.md S4 |
| 8 | Travel Rule data exchange implemented | TFR Art. 14(4) | Integration test | TRISA/OpenVASP |
| 9 | Originator data retrievable | TFR Art. 14 | API test | kyc-hooks.md S9.3 |
| 10 | Beneficiary data retrievable | TFR Art. 14 | API test | kyc-hooks.md S9.3 |

**Checklist:**
- [ ] 6. All CASP transfers require Travel Rule data (no threshold)
- [ ] 7. Self-hosted wallet verification for >EUR 1,000
- [ ] 8. TRISA or OpenVASP integration operational
- [ ] 9. Travel Rule data retrieval returns complete originator data
- [ ] 10. Beneficiary data included in all outgoing transfers

### 8.3 AML Screening

| # | Requirement | Regulation | Verification | Galileo Reference |
|---|-------------|------------|--------------|-------------------|
| 11 | On-chain sanctions oracle | EU restrictive measures | Oracle address configured | aml-screening.md S3 |
| 12 | Off-chain API integration | Best practice | API test | aml-screening.md S11 |
| 13 | Strict mode enabled | Best practice | Configuration check | aml-screening.md S10.2 |
| 14 | High-value threshold screening | Best practice | Threshold test | aml-screening.md S6 |
| 15 | Risk scoring implemented | Best practice | Score calculation test | aml-screening.md S7 |

**Checklist:**
- [ ] 11. Chainalysis Oracle address verified for deployment chain
- [ ] 12. TRM Labs or Elliptic API integrated and tested
- [ ] 13. Strict mode (fail-closed) enabled for sanctions checks
- [ ] 14. Off-chain screening for transfers >EUR 10,000
- [ ] 15. Risk scoring thresholds calibrated

### 8.4 Record Keeping

| # | Requirement | Regulation | Verification | Galileo Reference |
|---|-------------|------------|--------------|-------------------|
| 16 | Transaction records 5 years | MiCA Art. 68(9) | Retention policy | data-retention.md S3.1 |
| 17 | KYC records 5 years | Directive (EU) 2015/849 Art. 40 | Retention policy | data-retention.md S3.2.1 |
| 18 | Travel Rule messages retained 5 years | TFR Art. 26 | Audit trail check | audit-trail.md |
| 19 | Sanctions check logs | MiCA Art. 68(9) | Audit events | aml-screening.md S8 |
| 20 | Audit trail tamper-evident | Best practice | Merkle anchoring | audit-trail.md |

**Checklist:**
- [ ] 16. Transaction records retained for minimum 5 years
- [ ] 17. KYC/AML records retained for 5 years from end of relationship
- [ ] 18. Travel Rule messages stored with transaction reference
- [ ] 19. All sanctions checks logged with timestamp and result
- [ ] 20. Daily Merkle root anchoring for audit integrity

### 8.5 Organizational

| # | Requirement | Regulation | Verification | Galileo Reference |
|---|-------------|------------|--------------|-------------------|
| 21 | CASP authorization application | MiCA Art. 62 | NCA submission | - |
| 22 | Capital requirements met | MiCA Art. 67 | Bank statement | - |
| 23 | EU-resident director appointed | MiCA Art. 59(2) | Corporate records | - |
| 24 | DORA compliance | DORA | ICT assessment | - |
| 25 | Jurisdiction rules configured | MiCA | Module configuration | jurisdiction-rules.md |

**Checklist:**
- [ ] 21. MiCA authorization application submitted to NCA
- [ ] 22. Minimum capital (EUR 50k-150k) maintained
- [ ] 23. EU-resident director in management body
- [ ] 24. DORA ICT risk management framework implemented
- [ ] 25. Jurisdiction compliance modules configured per jurisdiction-rules.md

---

## 9. Common Pitfalls

### 9.1 Pitfall 1: Missing Travel Rule Threshold Nuances

**What goes wrong:** Applying EUR 1,000 threshold incorrectly for EU CASP-to-CASP transfers

**Why it happens:** Confusion with FATF Recommendation 16 threshold vs TFR 2023/1113

**How to avoid:**
- TFR 2023/1113 has **NO de minimis threshold** for CASP-to-CASP transfers
- EUR 1,000 threshold applies ONLY to self-hosted wallet verification
- Document clearly: "All crypto transfers between CASPs require full Travel Rule data"

**Warning signs:** Documentation suggesting small CASP-to-CASP transfers are exempt

### 9.2 Pitfall 2: Relying on an Expired Transitional Period

**What goes wrong:** Operating under a former national registration after the transitional regime has ended

**Why it happens:** MiCA allowed Member States to set different transitional periods until 1 July 2026

**How to avoid:**
- Check the status of each provider in the public register kept by ESMA
- Do not rely on a national registration granted before MiCA

**Warning signs:** A provider citing a national registration instead of a MiCA authorization

### 9.3 Pitfall 3: Incomplete Originator/Beneficiary Data

**What goes wrong:** KYC claims missing Travel Rule required fields

**Why it happens:** KYC designed for identity verification, not Travel Rule

**How to avoid:**
- Ensure KYC claim schema includes ALL TFR Article 14 fields
- Validate claims against Travel Rule requirements before acceptance
- Reference kyc-hooks.md Section 5.3 for required claim data

**Warning signs:** KYC claims with only name and no address/ID/DOB

### 9.4 Pitfall 4: Sanctions Screening Gaps

**What goes wrong:** Relying solely on on-chain oracle with 60+ day latency

**Why it happens:** Not understanding oracle update delays

**How to avoid:**
- Layer on-chain oracle with off-chain API (TRM Labs, Elliptic)
- Implement daily batch scanning of all token holders
- Maintain supplementary blocklist for new OFAC designations

**Warning signs:** Only Chainalysis Oracle configured; no off-chain API

### 9.5 Pitfall 5: Ignoring Self-Hosted Wallet Requirements

**What goes wrong:** Not verifying customer controls self-hosted wallet

**Why it happens:** Focus on CASP-to-CASP, forgetting self-custody

**How to avoid:**
- Implement wallet ownership verification for >EUR 1,000 to/from self-hosted
- Signature verification is simplest method
- Link verified wallets to customer identity

**Warning signs:** No self-hosted wallet verification flow implemented

---

## 10. Regulatory References

### 10.1 Primary Regulations

| Regulation | Citation | Key Articles |
|------------|----------|--------------|
| **MiCA** | [Regulation (EU) 2023/1114](https://eur-lex.europa.eu/eli/reg/2023/1114/oj) | Art. 2(3) (scope), Art. 59-83 (CASP), Art. 143 (Transition), Annex IV (capital) |
| **TFR** | [Regulation (EU) 2023/1113](https://eur-lex.europa.eu/eli/reg/2023/1113/oj) | Art. 14 (originator CASP), Art. 16 (beneficiary CASP), Art. 26 (retention) |
| **5AMLD** | [Directive (EU) 2018/843](https://eur-lex.europa.eu/eli/dir/2018/843/oj) | Amends Directive (EU) 2015/849, whose Art. 40 covers retention |
| **DORA** | [Regulation (EU) 2022/2554](https://eur-lex.europa.eu/eli/reg/2022/2554/oj) | Full (ICT resilience) |

### 10.2 Galileo Specifications

| Specification | Path | Relevant Sections |
|---------------|------|-------------------|
| KYC Hooks | `specifications/compliance/kyc-hooks.md` | S5 (KYC Levels), S9 (Travel Rule) |
| AML Screening | `specifications/compliance/aml-screening.md` | S3 (Oracle), S6 (High-Value), S11 (Providers) |
| Data Retention | `specifications/infrastructure/data-retention.md` | S3 (Classification), S4 (Conflict Resolution) |
| Jurisdiction Rules | `specifications/compliance/jurisdiction-rules.md` | Full |

### 10.3 External Resources

- [ESMA, Markets in Crypto-Assets Regulation](https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica)
- [EBA AML Guidelines](https://www.eba.europa.eu/regulation-and-policy/anti-money-laundering-and-countering-financing-terrorism)
- [21 Analytics Travel Rule Guide](https://www.21analytics.co/travel-rule-regulations/european-union-eu-travel-rule-regulation/)
- [TRISA Protocol](https://travelrule.io/)
- [OpenVASP Protocol](https://openvasp.org/)

---

## Document Metadata

| Property | Value |
|----------|-------|
| **Guide ID** | GGUIDE-COMPLIANCE-002 |
| **Version** | 1.0.0 |
| **Status** | Draft |
| **Created** | 2026-02-01 |
| **Last Modified** | 2026-02-01 |
| **Authors** | Galileo Protocol contributors |
| **Target Audience** | Implementers, Compliance Officers, Legal Teams |
| **Reference frameworks** | MiCA 2023/1114, TFR 2023/1113, 5AMLD |

---

*End of MiCA/CASP Compliance Implementation Guide*
