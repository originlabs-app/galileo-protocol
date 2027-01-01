# Ownership Transfer Specification

**Specification:** GSPEC-TRANSFER-001
**Status:** Draft
**Version:** 1.0.0
**Last Updated:** 2026-01-31

## 1. Overview

### 1.1 Purpose

This specification defines the complete ownership transfer flows for luxury goods tokens in the Galileo ecosystem. It covers:

- Primary sales (brand to retailer to consumer)
- Secondary market transactions (resale, auction)
- Service and repair transfers (MRO)
- Administrative transfers (recovery, forced)
- Batch operations

**Implementation note:** The calls, reason codes, events and errors below follow the contracts in `contracts/src`. Checks described as off-chain, and the off-chain records named in section 13.3, are not enforced by those contracts.

### 1.2 Single-Supply Token Pattern

Each `IGalileoToken` deployment represents ONE physical luxury product:

- `totalSupply() = 1` until the token is burned or decommissioned
- `balanceOf(owner) = 1` for current owner
- Transfer of entire balance = ownership change
- One owner at any time (no fractional ownership)

### 1.3 Integration Layers

Ownership transfer integrates three protocol layers:

| Layer | Interface | Role |
|-------|-----------|------|
| Identity | `IGalileoIdentityRegistry` | Verify participant identities and claims |
| Compliance | `IGalileoCompliance` | Enforce transfer rules via modules |
| Token | `IGalileoToken` | Execute transfers and manage state |

## 2. Transfer Validation Sequence

### 2.1 Complete Validation Flow

Every transfer must pass through this validation sequence:

```
transfer(to, amount) called on IGalileoToken
           |
           v
[1. Check token pause status]
    └── token.paused() == true?
    └── REVERT: "Pausable: paused"
           |
           v
[2. Check sender and receiver freeze status]
    └── token.isFrozen(from) || token.isFrozen(to)?
    └── REVERT: "wallet is frozen"
           |
           v
[3. Check decommission status]
    └── token.isDecommissioned() == true?
    └── REVERT: "Token decommissioned"
           |
           v
[4. Check unfrozen balance]
    └── amount > (balanceOf(from) - getFrozenTokens(from))?
    └── REVERT: "Insufficient Balance"
           |
           v
[5. Identity Registry verification]
    └── identityRegistry.isVerified(to) == false?
    └── REVERT: "Transfer not possible"

    Verification checks:
    - Address registered in Identity Registry
    - Identity has required claims
    - Claims from trusted issuers
    - Claims not expired
           |
           v
[6. Compliance check (all modules)]
    └── compliance.canTransfer(from, to, amount) == false?
    └── REVERT: "Transfer not possible"

    Modules available in contracts/src:
    - Sanctions screening
    - Jurisdiction restrictions
    - Brand authorization
    - CPO certification
    - Service center authorization
           |
           v
[7. Execute transfer]
    └── Update balances: from -= amount, to += amount
    └── EMIT: Transfer(from, to, amount)
           |
           v
[8. Post-transfer notification]
    └── compliance.transferred(from, to, amount)
    └── Modules update internal state
           |
           v
TRANSFER COMPLETE
```

### 2.2 Compliance Module Evaluation Order

Modules are evaluated in the order in which they are configured on the compliance contract, and evaluation stops at the first rejection. Recommended order:

| Priority | Module Type | Rationale |
|----------|-------------|-----------|
| 1 | Sanctions | Fastest check, highest risk |
| 2 | Jurisdiction | Geographic restrictions |
| 3 | Balance | Quantity limits |
| 4 | Time | Temporal restrictions |
| 5 | Role | Permission checks |
| 6 | Brand | Brand-specific rules |
| 7 | Certification | CPO requirements |
| 8 | Service | Service authorization |

## 3. Primary Sale Flow

### 3.1 Brand to Authorized Retailer

**Scenario:** Brand distribution center transfers newly manufactured product token to authorized retailer.

```
Brand Wallet ──[IGalileoToken.transfer()]──> Retailer Wallet
```

**Preconditions:**

| Requirement | Verification |
|-------------|--------------|
| Brand holds the token | `balanceOf(brand) == 1` |
| Retailer registered | `identityRegistry.isVerified(retailer) == true` |
| Retailer has claim | `batchVerify(retailer, [AUTHORIZED_RETAILER]) == [true]` |
| Retailer country allowed | `jurisdictionModule.isCountryAllowed(retailerCountry)` |
| Token not paused | `token.paused() == false` |

**Compliance Modules Active:**

- `IJurisdictionModule`: Territory distribution rights
- `IBrandAuthorizationModule`: Retailer authorization verification

**Event Emissions:**

```solidity
// Standard ERC-20
emit Transfer(brandWallet, retailerWallet, 1);

// Only when transferWithReason() is used
emit TransferWithReason(
    brandWallet,
    retailerWallet,
    1,
    keccak256("SALE"),
    "B2B distribution to authorized retailer"
);
```

**Post-Conditions:**

- Token balance: Brand = 0, Retailer = 1
- CPO status: Not applicable (new product)
- Product state: In retail inventory

### 3.2 Retailer to Consumer (First Sale)

**Scenario:** Authorized retailer sells product to verified consumer.

```
Retailer Wallet ──[IGalileoToken.transfer()]──> Consumer Wallet
```

**Preconditions:**

| Requirement | Verification |
|-------------|--------------|
| Retailer has token | `balanceOf(retailer) == 1` |
| Retailer is authorized | `batchVerify(retailer, [AUTHORIZED_RETAILER]) == [true]` |
| Consumer registered | `identityRegistry.isVerified(consumer) == true` |
| Consumer has KYC | `batchVerify(consumer, [KYC_BASIC]) == [true]` |
| Consumer country not sanctioned | `jurisdictionModule.isCountryAllowed(consumerCountry)` |
| High-value: Enhanced KYC | If value > threshold: `batchVerify(consumer, [KYC_ENHANCED])` |

**Compliance Modules Active:**

- `IJurisdictionModule`: Consumer country verification
- `IBrandAuthorizationModule`: Retailer validation
- Balance modules (if applicable)

**Event Emissions:**

```solidity
emit Transfer(retailerWallet, consumerWallet, 1);

emit TransferWithReason(
    retailerWallet,
    consumerWallet,
    1,
    keccak256("SALE"),
    "First retail sale to consumer"
);
```

**Post-Conditions:**

- Token balance: Retailer = 0, Consumer = 1
- Warranty period starts (if applicable)
- Product state: Owned by consumer
- First sale timestamp recorded off-chain

## 4. Secondary Sale (Resale) Flow

### 4.1 Consumer to Consumer (Standard Resale)

**Scenario:** Current owner sells to another verified consumer.

```
Seller Wallet ──[IGalileoToken.transfer()]──> Buyer Wallet
```

**Preconditions:**

| Requirement | Verification |
|-------------|--------------|
| Seller owns token | `balanceOf(seller) == 1` |
| Seller has KYC | `batchVerify(seller, [KYC_BASIC]) == [true]` |
| Buyer registered | `identityRegistry.isVerified(buyer) == true` |
| Buyer has KYC | `batchVerify(buyer, [KYC_BASIC]) == [true]` |
| Buyer country not sanctioned | `jurisdictionModule.isCountryAllowed(buyerCountry)` |

**Compliance Modules Active:**

- `IJurisdictionModule`: Buyer country verification
- `ICPOCertificationModule`: If CPO required for resale

**Event Emissions:**

```solidity
emit Transfer(sellerWallet, buyerWallet, 1);

emit TransferWithReason(
    sellerWallet,
    buyerWallet,
    1,
    keccak256("SALE"),
    "Peer-to-peer resale"
);
```

**Post-Conditions:**

- Token balance: Seller = 0, Buyer = 1
- CPO status: Maintained if was certified
- Provenance: Updated with new ownership record

### 4.2 Resale with CPO Certification Required

**Scenario:** Brand requires CPO certification before resale is permitted.

```
Compliance check: token.isCPOCertified() == true required
```

**Full CPO Resale Flow:**

```
Step 1: Seller sends to Authenticator (temporary transfer)
Seller Wallet ──[transfer]──> Authenticator Wallet

Step 2: Authenticator inspects and certifies
Authenticator ──[token.certifyCPO(uri)]──> Token Contract

Step 3: Authenticator returns to Seller
Authenticator Wallet ──[transfer]──> Seller Wallet

Step 4: Seller completes sale to Buyer
Seller Wallet ──[transfer]──> Buyer Wallet
```

**CPO Certification Preconditions:**

| Requirement | Verification |
|-------------|--------------|
| Authenticator has claim | `batchVerify(authenticator, [AUTHENTICATOR]) == [true]` |
| Authenticator is brand-approved | Brand-specific claim or whitelist |
| Token not already certified | `token.isCPOCertified() == false` |

**CPO Certification Events:**

```solidity
// On certification
emit CPOCertified(
    tokenAddress,
    authenticatorAddress,
    block.timestamp,
    "ipfs://Qm...certification-details"
);

// On transfer after certification
emit CPOTransferred(tokenAddress, sellerWallet, buyerWallet, true);
```

`CPOTransferred` is declared in `TokenEvents.sol`. The reference `GalileoToken` does not emit it: certification stays attached to the token, and indexers derive the event from `Transfer` while `isCPOCertified()` is true.

### 4.3 Auction House Sale

**Scenario:** Consignor sells through auction house to winning bidder.

```
Consignor Wallet ──[transfer]──> Auction House Wallet ──[transfer]──> Winner Wallet
```

**Step 1: Consignment (Consignor to Auction House)**

| Requirement | Verification |
|-------------|--------------|
| Consignor owns token | `balanceOf(consignor) == 1` |
| Consignor has KYC | `batchVerify(consignor, [KYC_BASIC]) == [true]` |
| Auction house registered | `identityRegistry.isVerified(auctionHouse) == true` |
| Auction house has claim | `batchVerify(auctionHouse, [AUCTION_HOUSE]) == [true]` |
| CPO verified | Pre-auction authentication completed |

**Step 2: Settlement (Auction House to Winner)**

| Requirement | Verification |
|-------------|--------------|
| Auction house holds token | `balanceOf(auctionHouse) == 1` |
| Winner registered | `identityRegistry.isVerified(winner) == true` |
| Winner has KYC | High-value auctions: `batchVerify(winner, [KYC_ENHANCED])` |
| Winner country not sanctioned | `jurisdictionModule.isCountryAllowed(winnerCountry)` |

**Event Emissions:**

```solidity
// Consignment transfer
emit TransferWithReason(
    consignorWallet,
    auctionHouseWallet,
    1,
    keccak256("AUCTION"),
    "Consigned for auction lot #12345"
);

// Settlement transfer
emit TransferWithReason(
    auctionHouseWallet,
    winnerWallet,
    1,
    keccak256("AUCTION"),
    "Auction settlement lot #12345"
);
```

## 5. MRO (Maintenance, Repair, Overhaul) Transfer

### 5.1 Transfer to Service Center

**Scenario:** Owner sends product for service/repair.

```
Owner Wallet ──[IGalileoToken.transfer()]──> Service Center Wallet
```

**Preconditions:**

| Requirement | Verification |
|-------------|--------------|
| Owner holds token | `balanceOf(owner) == 1` |
| Owner has KYC | `batchVerify(owner, [KYC_BASIC]) == [true]` |
| Service center registered | `identityRegistry.isVerified(serviceCenter) == true` |
| Service center has claim | `batchVerify(serviceCenter, [SERVICE_CENTER]) == [true]` |
| Service center authorized for type | `serviceModule.isAuthorizedForServiceType(serviceCenter, serviceType)` |

**Service Types** (constants `SERVICE_TYPE_REPAIR()`, `SERVICE_TYPE_RESTORATION()`, and so on in `IServiceCenterModule`):

| Type | Description | Authorization |
|------|-------------|---------------|
| REPAIR | Standard repair work | Basic SERVICE_CENTER claim |
| RESTORATION | Full restoration | Brand + SERVICE_CENTER claims |
| AUTHENTICATION | Authenticity verification | AUTHENTICATOR claim |
| CUSTOMIZATION | Custom modifications | Brand authorization required |
| INSPECTION | Condition assessment | SERVICE_CENTER claim |

**Event Emissions:**

```solidity
emit Transfer(ownerWallet, serviceCenterWallet, 1);

emit TransferWithReason(
    ownerWallet,
    serviceCenterWallet,
    1,
    keccak256("SERVICE_TRANSFER"),
    "Service request: movement overhaul"
);
```

**Post-Conditions:**

- Token balance: Owner = 0, Service Center = 1
- Transfer type: Temporary (expectation of return)
- Service record: Created off-chain
- Owner identity: Recorded for return verification

### 5.2 Return from Service Center

**Scenario:** Service complete, returning product to owner.

```
Service Center Wallet ──[IGalileoToken.transfer()]──> Owner Wallet
```

**Preconditions:**

| Requirement | Verification |
|-------------|--------------|
| Service center holds token | `balanceOf(serviceCenter) == 1` |
| Service center has claim | `batchVerify(serviceCenter, [SERVICE_CENTER]) == [true]` |
| Owner identity unchanged | Same identity as pre-service transfer |
| Service complete | Off-chain service record marked complete |

**Event Emissions:**

```solidity
emit Transfer(serviceCenterWallet, ownerWallet, 1);

emit TransferWithReason(
    serviceCenterWallet,
    ownerWallet,
    1,
    keccak256("SERVICE_TRANSFER"),
    "Service completed: movement overhaul"
);
```

**Post-Conditions:**

- Token balance: Service Center = 0, Owner = 1
- Service record: Linked to product DPP
- Provenance: Service event recorded off-chain (see `repair.schema.json`)

## 6. Gift Transfer

**Scenario:** Owner gifts product to family member or friend.

```
Giver Wallet ──[IGalileoToken.transferWithReason()]──> Recipient Wallet
```

**Preconditions:**

| Requirement | Verification |
|-------------|--------------|
| Giver owns token | `balanceOf(giver) == 1` |
| Giver has KYC | `batchVerify(giver, [KYC_BASIC]) == [true]` |
| Recipient registered | `identityRegistry.isVerified(recipient) == true` |
| Recipient has KYC | `batchVerify(recipient, [KYC_BASIC]) == [true]` |
| Recipient country allowed | `jurisdictionModule.isCountryAllowed(recipientCountry)` |
| No CPO requirement for gifts | Brand policy dependent |

**Event Emissions:**

```solidity
emit Transfer(giverWallet, recipientWallet, 1);

emit TransferWithReason(
    giverWallet,
    recipientWallet,
    1,
    keccak256("GIFT"),
    "Gift transfer to family member"
);
```

**Special Considerations:**

- Some jurisdictions require gift tax documentation
- High-value gifts may require enhanced due diligence
- Brand warranty policies may vary for gifted items

## 7. Recovery Transfer (Lost Wallet)

### 7.1 Recovery Initiation

**Scenario:** Owner loses access to wallet, needs to recover token to new address.

```
Agent calls: token.recoveryAddress(lostWallet, newWallet, ownerIdentity)
```

**Recovery Process:**

```
Step 1: Owner contacts brand/issuer
         |
         v
Step 2: Off-chain identity verification
    - Government ID verification
    - Knowledge-based authentication
    - Proof of original purchase
    - Biometric verification (if available)
         |
         v
Step 3: Agent initiates recovery
    - Agent MUST have AGENT_ROLE
    - Production: Multi-sig (2-of-3 minimum)
         |
         v
Step 4: Token transferred from lostWallet to newWallet
         |
         v
Step 5: Identity registry updated
    - newWallet registered with the same identity and country
    - lostWallet entry deleted
```

**Preconditions:**

| Requirement | Verification |
|-------------|--------------|
| Caller has AGENT_ROLE | `token.isAgent(caller) == true` |
| Multi-sig for production | 2-of-3 agent signatures minimum |
| Identity proof verified | Off-chain verification complete |
| Owner identity matches | `identity(lostWallet) == ownerIdentity` (checked by the agent, off-chain) |
| New wallet controlled by the identity | `ownerIdentity.keyHasPurpose(keccak256(abi.encode(newWallet)), 1) == true` |
| Lost wallet holds the token | `balanceOf(lostWallet) != 0` |
| New wallet verified and compliant | Same checks as a forced transfer (section 8) |

**Event Emissions:**

```solidity
emit Transfer(lostWallet, newWallet, 1);

emit RecoverySuccess(
    lostWallet,
    newWallet,
    ownerIdentity
);
```

`recoveryAddress()` does not emit `TransferWithReason`. The evidence supporting the recovery is kept off-chain by the agent.

**Post-Conditions:**

- Token balance: Lost Wallet = 0, New Wallet = 1
- Identity registry: New wallet registered, lost wallet entry deleted
- Provenance chain: Recovery event documented
- Freeze status: Full or partial freeze on the lost wallet is carried over to the new wallet

## 8. Forced Transfer (Compliance/Legal)

**Scenario:** Regulatory or legal authority requires token transfer.

```
Agent calls: token.forcedTransfer(from, to, amount)
```

**Use Cases:**

| Use Case | Authority | Example |
|----------|-----------|---------|
| Court-ordered seizure | Legal system | Bankruptcy proceeding asset transfer |
| Regulatory action | Financial regulator | AML investigation asset freeze |
| Fraud recovery | Brand/consortium | Recovery of fraudulently obtained product |
| Estate settlement | Probate court | Inheritance distribution |

**Preconditions:**

| Requirement | Verification |
|-------------|--------------|
| Caller has AGENT_ROLE | `token.isAgent(caller) == true` |
| Receiver not frozen | `token.isFrozen(to) == false` |
| Receiver verified | `identityRegistry.isVerified(to) == true` |
| Compliance modules allow | `compliance.canTransfer(from, to, amount) == true` |
| Legal documentation | Recorded off-chain by the agent before the call |

**Event Emissions:**

```solidity
emit Transfer(fromWallet, toWallet, 1);

// Only when part of the balance was frozen
emit TokensUnfrozen(fromWallet, 1);
```

`forcedTransfer()` takes no reason code and does not emit `TransferWithReason`. The legal basis (for example "Court order #2026-CV-12345") is kept in the off-chain audit trail, linked by transaction hash.

**Post-Conditions:**

- Token transferred without the sender's signature, and even if the token is paused or the sender is frozen
- Receiver identity and compliance module checks still applied
- Off-chain record links the transaction to the legal documentation
- Off-chain notification to affected parties

## 9. Inheritance Transfer

**Scenario:** Owner deceased, token transferred to heir.

```
Executor/Agent initiates transfer on behalf of estate
```

**Inheritance Process:**

```
Step 1: Death certificate verified (off-chain)
         |
         v
Step 2: Probate/estate documents verified
    - Will or intestacy determination
    - Heir identification
    - Executor/administrator appointment
         |
         v
Step 3: Heir identity registered (if not already)
         |
         v
Step 4: Agent initiates transfer
    - Using forcedTransfer(deceasedWallet, heirWallet, 1)
    - Legal documentation kept off-chain
         |
         v
Step 5: Token transferred to heir
```

**Preconditions:**

| Requirement | Verification |
|-------------|--------------|
| Caller has AGENT_ROLE | `token.isAgent(caller) == true` |
| Estate documents verified | Off-chain legal verification |
| Heir registered | `identityRegistry.isVerified(heir) == true` |
| Heir has KYC | `batchVerify(heir, [KYC_BASIC]) == [true]` |

**Event Emissions:**

```solidity
// Agent-initiated transfer
emit Transfer(deceasedWallet, heirWallet, 1);
```

If the executor lawfully controls the holder wallet, the transfer can instead be made with a reason code:

```solidity
token.transferWithReason(
    heirWallet,
    1,
    keccak256("INHERITANCE"),
    "Estate transfer per probate case #2026-PR-789"
);
```

## 10. Cross-Border Transfer

**Scenario:** Transfer between parties in different countries.

```
Sender (Country A) ──[transfer]──> Receiver (Country B)
```

**Additional Verification:**

| Check | Verification |
|-------|--------------|
| Sender country allowed | `jurisdictionModule.isCountryAllowed(senderCountry)` |
| Receiver country allowed | `jurisdictionModule.isCountryAllowed(receiverCountry)` |
| No cross-border restrictions | Brand may restrict specific corridors |
| Export control compliance | May require off-chain documentation |

**Country Corridor Restrictions:**

Some transfers may be blocked even between non-sanctioned countries:

```json
{
  "blockedCorridors": [
    {
      "from": [840],
      "to": [156],
      "reason": "Export control - technology items"
    }
  ]
}
```

**CITES Considerations:**

For products with exotic materials:

- Off-chain CITES permit verification required
- Permit hash may be included in transfer data
- A dedicated claim topic may be added through the RFC process (none is defined in v1.0)

## 11. Batch Transfer

**Scenario:** High-volume operations on a token contract with a supply above 1.

Because each `GalileoToken` has a supply of 1, a batch on one contract can carry only one effective transfer. Moving several products means one call per token contract, or a multicall wrapper.

```solidity
// Single transaction for multiple transfers
token.batchTransfer(
    [retailer1],
    [1]
);
```

**Preconditions:**

| Requirement | Verification |
|-------------|--------------|
| Sender has sufficient balance | `balanceOf(sender) >= sum(amounts)` |
| All receivers verified | Each receiver passes identity check |
| All transfers compliant | Each transfer passes compliance check |
| Atomic execution | All succeed or all fail |

**Batch Compliance Check:**

```solidity
// Pre-check all transfers before execution
bool[] memory results = compliance.canTransferBatch(
    senders,
    receivers,
    amounts
);

// All must pass for batch to execute
for (uint i = 0; i < results.length; i++) {
    require(results[i], "Batch transfer compliance failure");
}
```

**Gas Considerations:**

- Maximum batch size for compliance pre-checks: `compliance.maxBatchSize()`
- More efficient than individual transfers
- Pre-flight checks recommended before submission

## 12. CPO Certification Flow

### 12.1 Certification Process

**Scenario:** Product authenticated and certified for secondary market.

```
Owner sends to Authenticator -> Authenticator certifies -> Returns to Owner
```

**Certification Steps:**

```
Step 1: Owner transfers to Authenticator
Owner Wallet ──[transfer]──> Authenticator Wallet

Step 2: Physical inspection
    - Serial number verification
    - Condition assessment
    - Authenticity checks
    - Documentation review

Step 3: Certification issued
Authenticator ──[token.certifyCPO(uri)]──> Token Contract

Step 4: Return to Owner
Authenticator Wallet ──[transfer]──> Owner Wallet
```

**Certification Preconditions:**

| Requirement | Verification |
|-------------|--------------|
| Authenticator holds token | `balanceOf(authenticator) == 1` |
| Authenticator has claim | `batchVerify(authenticator, [AUTHENTICATOR]) == [true]` |
| Token not already certified | `token.isCPOCertified() == false` |
| Certification URI valid | Points to inspection report |

**Certification Event:**

```solidity
emit CPOCertified(
    tokenAddress,
    authenticatorAddress,
    block.timestamp,
    "ipfs://Qm...certification-report"
);
```

### 12.2 CPO Revocation

**Scenario:** CPO certification revoked due to discovered issues.

**Revocation Triggers:**

| Trigger | Authority |
|---------|-----------|
| Damage discovered | Original certifier |
| Authenticity concerns | Brand agent |
| Certifier fraud | Brand agent |
| Customer request | Original certifier or brand agent |

`revokeCPO(reason)` can be called by the original certifier or by an account holding `AGENT_ROLE`.

**Revocation Event:**

```solidity
emit CPORevoked(
    tokenAddress,
    revokerAddress,
    block.timestamp,
    "Undisclosed damage found during subsequent inspection"
);
```

## 13. Transfer Reason Codes

### 13.1 Standard Reason Codes

`transferWithReason()` accepts only the following codes, each passed as the keccak256 hash of its name. Any other value reverts with `InvalidReasonCode`.

| Code | `reasonCode` value | Typical use |
|------|--------------------|-------------|
| `SALE` | `keccak256("SALE")` | B2B distribution, first consumer sale, resale |
| `GIFT` | `keccak256("GIFT")` | Gift between individuals |
| `INHERITANCE` | `keccak256("INHERITANCE")` | Estate transfer |
| `WARRANTY_CLAIM` | `keccak256("WARRANTY_CLAIM")` | Return for warranty service |
| `SERVICE_TRANSFER` | `keccak256("SERVICE_TRANSFER")` | Transfer to or return from a service center |
| `AUCTION` | `keccak256("AUCTION")` | Auction consignment or settlement |
| `LOAN` | `keccak256("LOAN")` | Temporary loan (museum, exhibition) |

Operations without a reason code:

| Operation | Function | Events |
|-----------|----------|--------|
| Lost wallet recovery | `recoveryAddress()` | `Transfer`, `RecoverySuccess` |
| Court-ordered or regulatory transfer | `forcedTransfer()` | `Transfer` |
| Decommission | `decommission(holder, reason)` | `Transfer` to the zero address |

### 13.2 Reason Code Usage

```solidity
// Using extended transfer
token.transferWithReason(
    recipient,
    1,
    keccak256("SALE"),
    "Private sale via Example Resale #ORD-12345"
);
```

### 13.3 Off-Chain Records

The reason code describes the category of a transfer. Finer detail (first sale or resale, consignment or settlement, service order, hammer price, legal reference) belongs in `reasonDescription` or in off-chain EPCIS events (`specifications/schemas/events/`). The contracts do not emit dedicated events for these cases. `reasonDescription` is public and permanent: it MUST NOT contain personal data.

## 14. Error Handling

### 14.1 Standard Errors

The reference token reverts with the following messages and custom errors:

| Error | Condition | Resolution |
|-------|-----------|------------|
| `"Pausable: paused"` | Token globally paused | Wait for unpause or contact issuer |
| `"wallet is frozen"` | Sender or receiver address frozen | Contact issuer for resolution |
| `"Token decommissioned"` | Token has been decommissioned | None: the product has left circulation |
| `"Insufficient Balance"` | Balance, net of frozen tokens, is too low | Check balance and partial freeze |
| `"Transfer not possible"` | Receiver not verified, or a compliance module rejected | Check `isVerified(to)` and `canTransferWithReason()` |
| `InvalidReasonCode(reasonCode)` | Reason code not listed in section 13.1 | Use a supported code |
| `NotAuthorizedCertifier(caller)` | Caller cannot certify or revoke CPO | Use authorized certifier |
| `AlreadyCPOCertified(token, certifier)` | Token already certified | Revoke first |
| `NotCPOCertified(token)` | Certification data read or revoked while absent | Obtain CPO certification first |

### 14.2 Error Resolution Flow

```
Transfer fails with error
         |
         v
[Parse error type]
         |
         +-- "Pausable: paused" --> Wait or contact issuer
         +-- "wallet is frozen" --> Contact issuer
         +-- "Transfer not possible"
         |        +-- isVerified(to) == false --> Register receiver identity and claims
         |        +-- isVerified(to) == true  --> Check compliance.canTransferWithReason()
         +-- InvalidReasonCode --> Use a code from section 13.1
```

### 14.3 Detailed Failure Information

```solidity
// Get detailed failure reason
(bool allowed, string memory reason, address failingModule) =
    compliance.canTransferWithReason(from, to, amount);

if (!allowed) {
    // reason: "<module name>: transfer not compliant"
    // failingModule: address of that module
}
```

## 15. Related Specifications

- `IGalileoToken.sol` - Token interface with CPO and reason code support
- `IIdentityRegistry.sol` - Identity verification (`IGalileoIdentityRegistry`)
- `IGalileoCompliance.sol` - Modular compliance with canTransfer
- `IJurisdictionModule.sol` - Country-based restrictions
- `ICPOCertificationModule.sol` - CPO requirement enforcement
- `IServiceCenterModule.sol` - MRO authorization
- `jurisdiction-rules.md` - Detailed jurisdiction configuration

---

**Document History:**

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2026-01-31 | Galileo Protocol Contributors | Initial specification |
