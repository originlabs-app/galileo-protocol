# ERC-3643 Infrastructure — Base Sepolia Deployment

Deployed **2026-05-04**. Chain: **Base Sepolia** (chain ID `84532`).
Deployer: `0x313e107daA12c7c1867a7002744EaC15B2109D42`

Source of truth: [`contracts/deployments/base-sepolia.json`](contracts/deployments/base-sepolia.json)
Minting service: [`apps/api/src/services/blockchain/`](apps/api/src/services/blockchain/)

---

## Contract Addresses

| Contract | Address | Explorer |
|----------|---------|---------|
| GalileoAccessControl | `0xd460785a19c68251b4a7823107db2595a7e95d6d` | [view](https://sepolia.basescan.org/address/0xd460785a19c68251b4a7823107db2595a7e95d6d) |
| GalileoClaimTopicsRegistry | `0x819ea517923541c23d1b564dd52da84f0376eba2` | [view](https://sepolia.basescan.org/address/0x819ea517923541c23d1b564dd52da84f0376eba2) |
| GalileoTrustedIssuersRegistry | `0xe29c4be15b77ca9c4a77fb316106cc29b337c07c` | [view](https://sepolia.basescan.org/address/0xe29c4be15b77ca9c4a77fb316106cc29b337c07c) |
| GalileoIdentityRegistryStorage | `0xf0c89aa8dc11cb91be9ba0531f7f66445003e468` | [view](https://sepolia.basescan.org/address/0xf0c89aa8dc11cb91be9ba0531f7f66445003e468) |
| GalileoIdentityRegistry | `0x98eab0e9a3af0c5952ee55bb4b8ba78b3b114bc2` | [view](https://sepolia.basescan.org/address/0x98eab0e9a3af0c5952ee55bb4b8ba78b3b114bc2) |
| GalileoCompliance | `0xdf8b39f4105c5217280186104b588c1f0a08da62` | [view](https://sepolia.basescan.org/address/0xdf8b39f4105c5217280186104b588c1f0a08da62) |
| BrandAuthorizationModule | `0x29794bbe41b81f3a92428fcff474bf2b4bfedd33` | [view](https://sepolia.basescan.org/address/0x29794bbe41b81f3a92428fcff474bf2b4bfedd33) |
| CPOCertificationModule | `0x34a64a3f4f7c7b442c0476a2053522a585487984` | [view](https://sepolia.basescan.org/address/0x34a64a3f4f7c7b442c0476a2053522a585487984) |
| JurisdictionModule | `0x02c1ba96f09942290153065aae4f2af499c94d89` | [view](https://sepolia.basescan.org/address/0x02c1ba96f09942290153065aae4f2af499c94d89) |
| SanctionsModule | `0x563de2eb3c414cd981f966a5a34b9f3a8131de24` | [view](https://sepolia.basescan.org/address/0x563de2eb3c414cd981f966a5a34b9f3a8131de24) |
| ServiceCenterModule | `0x38a32b7b2d7310ff94c688eb00e21410007fa3d0` | [view](https://sepolia.basescan.org/address/0x38a32b7b2d7310ff94c688eb00e21410007fa3d0) |
| GalileoToken (example) | `0x0Eb8764115147Cea9299815ba18bc4724925Afcd` | [view](https://sepolia.basescan.org/address/0x0Eb8764115147Cea9299815ba18bc4724925Afcd) |

> This set replaced a first deployment of 2026-03-21, which the example token and the May 2026 mint still reference.
> Both deployed versions of GalileoIdentityRegistry predate the trusted-issuer check added on 2027-01-01 in
> [`GalileoIdentityRegistry.sol`](contracts/src/identity/GalileoIdentityRegistry.sol), and accept consent from a suspended
> issuer. Both deployed versions of GalileoAccessControl predate the same check in
> [`GalileoAccessControl.sol`](contracts/src/infrastructure/GalileoAccessControl.sol): they accept a role claim from any
> issuer. They hold test data only, and both contracts must be redeployed before any real identity claim or role relies
> on them.

> The example token is a pilot deployment. Production tokens are deployed per-product by the minting service — each product gets its own `GalileoToken` contract. The infrastructure addresses above are canonical and shared across all tokens.

---

## Bridge

L1 Standard Bridge (Ethereum Sepolia → Base Sepolia): `0xfd0Bf71F60660E2f608ed56e1659C450eB113120`

Helper script: [`scripts/bridge-to-base.mjs`](scripts/bridge-to-base.mjs)

---

## Testnet Faucet

The faucet lets developers request free Base Sepolia ETH to pay for gas when minting Digital Product Passports.

| Item | Value |
|------|-------|
| API endpoint | `POST /api/v1/faucet/drip` |
| Status endpoint | `GET /api/v1/faucet/status` |
| Public page | `/tools/faucet` (website) |
| Drip amount | 0.001 ETH per request |
| Rate limit | Per 24h: 1 request per wallet, 3 per IP address, 50 in total |
| Faucet wallet | `0xA46a59EcD84486f31Bc54A4D9d5C8241Aa998c2e` |

### Monitoring

```bash
# Check faucet balance and drip count
curl "$API_URL/api/v1/faucet/status"
```

### Refilling the faucet

When the faucet balance drops below 0.002 ETH, drips are automatically disabled.
To refill, send Base Sepolia ETH directly to the deployer wallet:

```
0xA46a59EcD84486f31Bc54A4D9d5C8241Aa998c2e
```

Bridge from Ethereum Sepolia using the [L1 Standard Bridge](https://superbridge.app/base-sepolia):

```bash
# Using the helper script
node scripts/bridge-to-base.mjs --amount=0.05
```

Or bridge manually via Superbridge at https://superbridge.app/base-sepolia.

### Enabling / disabling

Set `FAUCET_ENABLED=false` in `apps/api/.env` and restart the API to disable without redeploying.

---

## Post-Deployment TODOs

These steps remain before products can be transferred on-chain:

- [ ] **Add trusted issuer** — register Galileo's issuer DID in `GalileoTrustedIssuersRegistry` so identity claims are accepted
- [ ] **Register brand identities** — each brand deploying products must have an on-chain identity in `GalileoIdentityRegistry`
- [ ] **Unpause tokens** — newly deployed `GalileoToken` contracts start paused; call `unpause()` after setup
- [ ] **Sanctions oracle (mainnet only)** — wire a live sanctions list feed to `SanctionsModule` before going to Base Mainnet

---

## How to Use

### Mint a product token (API)

Create a product, then mint it as a brand administrator:

```http
POST /products/:id/mint
```

The service in `apps/api/src/services/blockchain/` deploys one compliance contract and one `GalileoToken` for the
product, then stores the contract address and the transaction hash on its passport.

Configuration is read from `contracts/deployments/base-sepolia.json` at startup — no hardcoded addresses in application code.
The API minting service embeds the compiled `GalileoCompliance` and
`GalileoToken` bytecode in `apps/api/src/services/blockchain/bytecode.ts` so
Docker/runtime deployments do not depend on ignored `contracts/out` artifacts.

### Re-deploy infrastructure (Foundry)

```bash
cd contracts
forge script script/Deploy.s.sol --rpc-url $BASE_SEPOLIA_RPC_URL \
  --private-key $DEPLOYER_PRIVATE_KEY --broadcast
```

Update `contracts/deployments/base-sepolia.json` after any redeployment.

### Prepare the minting wallet

Generate a dedicated Base Sepolia minting wallet locally. The helper writes
sensitive values only to ignored environment files and prints only public
funding details during normal use.

Security reminder: this repository is public on GitHub. Never commit wallet
secrets, RPC keys, API keys, database credentials, generated backups, or local
environment files. Keep production and testnet secrets in a secret manager.

```bash
node scripts/setup-wallet.mjs --write-env
```

Fund the printed `MINTING_WALLET_ADDRESS` with Base Sepolia ETH, then set
`BASE_SEPOLIA_RPC_URL` in `apps/api/.env.local`. The API also accepts the legacy
alias `BASE_SEPOLIA_RPC`.

Check readiness before attempting a live deploy/mint. This command prints only
public wallet/RPC/balance status and exits non-zero until the wallet is funded
and the RPC points to Base Sepolia:

```bash
node scripts/check-base-sepolia-readiness.mjs
```
