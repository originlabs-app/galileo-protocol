import { withPageMetadata } from "@/lib/page-metadata";
export const metadata = withPageMetadata({
  alternates: { canonical: "/docs/architecture" },
  title: 'Architecture | Galileo Documentation',
  description: 'Understand the hybrid on-chain/off-chain architecture of Galileo.',
});

export default function ArchitecturePage() {
  return (
    <>
      <h1>Hybrid Architecture</h1>

      <p>
        Galileo uses a hybrid on-chain/off-chain architecture that balances transparency
        with privacy. Personal data stays off-chain, where it can be deleted, while
        ownership records stay on-chain.
      </p>

      <p>
        <strong>Current state:</strong> this page describes the model of the
        specifications. The reference implementation runs on a public test
        network (Base Sepolia). It deploys one contract per product and resolves
        GS1 Digital Links. EPCIS events, hash anchoring and on-chain transfers
        through the API are not implemented yet.
      </p>

      <h2>Three-Layer Model</h2>

      <pre className="text-sm"><code>{`
+---------------------------------------------------------+
|                    OFF-CHAIN LAYER                       |
|  +--------------+  +--------------+  +--------------+  |
|  | DPP Storage  |  | EPCIS Events |  |  Personal    |  |
|  | (JSON-LD)    |  |  (History)   |  |    Data      |  |
|  +--------------+  +--------------+  +--------------+  |
|                         ^                               |
|                         | CRAB Model                    |
|                         | (hash anchoring)              |
+---------------------------------------------------------+
|                    RESOLVER LAYER                        |
|  +--------------------------------------------------+   |
|  |              GS1 Digital Link Resolver           |   |
|  |         (Context-Aware Role-Based Access)        |   |
|  +--------------------------------------------------+   |
|                         |                               |
+---------------------------------------------------------+
|                    ON-CHAIN LAYER                        |
|  +--------------+  +--------------+  +--------------+  |
|  |  ERC-3643    |  |  ONCHAINID   |  |  Compliance  |  |
|  |   Tokens     |  |  Registry    |  |   Modules    |  |
|  +--------------+  +--------------+  +--------------+  |
+---------------------------------------------------------+
`}</code></pre>

      <h2>On-Chain Layer</h2>
      <p>
        The on-chain layer stores ownership proofs and compliance state on an EVM blockchain:
      </p>
      <ul>
        <li><strong>ERC-3643 Tokens</strong>: Ownership records with built-in transfer rules</li>
        <li><strong>ONCHAINID Registry</strong>: Identity verification claims</li>
        <li><strong>Compliance Modules</strong>: Pluggable transfer rules</li>
      </ul>
      <p>
        On-chain data is public and permanent, so names, e-mail addresses and
        other direct identifiers must never be written there. Wallet addresses are
        on-chain and can be personal data when they can be linked to a person.
      </p>

      <h2>Off-Chain Layer</h2>
      <p>
        The off-chain layer stores detailed product and personal data:
      </p>
      <ul>
        <li><strong>DPP Storage</strong>: Digital Product Passport attributes</li>
        <li><strong>EPCIS Events</strong>: Full lifecycle event history</li>
        <li><strong>Personal Data</strong>: Customer information (encrypted, access-controlled)</li>
      </ul>
      <p>
        Off-chain data can be deleted, which is designed to support the GDPR right
        to erasure. Content hashes let anyone check that a record was not changed.
      </p>

      <h2>Resolver Layer</h2>
      <p>
        The GS1 Digital Link resolver bridges physical products to digital records:
      </p>
      <ul>
        <li><strong>URI Resolution</strong>: Scan QR code to get product data</li>
        <li><strong>Context-Aware Routing</strong>: Different views for different roles</li>
        <li><strong>Linkset Navigation</strong>: Discover related resources</li>
      </ul>

      <h2>CRAB Model (Designed for GDPR)</h2>
      <p>
        The specifications use the CRAB pattern to keep personal data erasable:
      </p>
      <ul>
        <li><strong>C</strong>laim hash on-chain: Cryptographic anchor only</li>
        <li><strong>R</strong>aw data off-chain: Actual content in storage that supports deletion</li>
        <li><strong>A</strong>ccess controlled: Role-based permissions</li>
        <li><strong>B</strong>linded deletion: Remove data while preserving hash proofs</li>
      </ul>

      <h2>Data Flow Example</h2>
      <p>
        When a product is sold:
      </p>
      <ol>
        <li>Buyer&apos;s identity is verified via ONCHAINID claims</li>
        <li>Compliance modules check transfer rules</li>
        <li>Token ownership transfers on-chain</li>
        <li>Sale event recorded off-chain (EPCIS)</li>
        <li>DPP updated with new owner reference</li>
      </ol>

      <h2>Further Reading</h2>
      <ul>
        <li><a href="/docs/identity">Identity System</a></li>
        <li><a href="/docs/token">Token Architecture</a></li>
        <li><a href="/docs/compliance/gdpr">GDPR Implementation Guide</a></li>
      </ul>
    </>
  );
}
