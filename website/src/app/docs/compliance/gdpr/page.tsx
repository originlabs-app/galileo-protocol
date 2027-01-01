import { withPageMetadata } from "@/lib/page-metadata";
export const metadata = withPageMetadata({
  alternates: { canonical: "/docs/compliance/gdpr" },
  title: 'GDPR Guide | Galileo Documentation',
  description: 'How the Galileo design keeps personal data off-chain and erasable.',
});

export default function GDPRGuidePage() {
  return (
    <>
      <h1>GDPR Guide</h1>

      <p>
        This guide explains how the Galileo design keeps personal data off-chain,
        where it can be corrected and deleted. Whoever deploys Galileo remains
        responsible for the lawfulness of its own processing. This is not legal
        advice.
      </p>

      <h2>The Challenge</h2>
      <p>
        GDPR Article 17 grants data subjects the &quot;right to erasure&quot; (right to be forgotten).
        Data written to a blockchain cannot be deleted. Galileo is designed around
        that limit by separating the two kinds of data.
      </p>

      <h2>CRAB Model</h2>
      <p>
        The Galileo specifications define the CRAB (Claim-Raw-Access-Blinded) model:
      </p>

      <h3>C — Claim Hash On-Chain</h3>
      <p>
        The chain receives product identifiers and references, never names or
        contact details. In the current contract, the link to the passport is
        written once, at deployment, and can be read by anyone:
      </p>
      <pre><code>{`// Read-only functions of GalileoToken
token.productDID(); // product identifier
token.productURI(); // address of the off-chain passport`}</code></pre>
      <p>
        The contract has no function that stores a passport hash yet. Wallet
        addresses are also public on-chain, and can be personal data when they can
        be linked to a person. The same applies to a hash of personal data.
      </p>

      <h3>R — Raw Data Off-Chain</h3>
      <p>
        Actual personal data lives in off-chain storage that can be deleted:
      </p>
      <pre><code>{`// Fictional example of an off-chain record
{
  "ownerName": "Jane Example",  // Deletable
  "email": "jane@example.com"   // Deletable
}`}</code></pre>

      <h3>A — Access Controlled</h3>
      <p>
        The specifications use role-based access control to limit who can see
        personal data:
      </p>
      <ul>
        <li>Owner: Full access to own data</li>
        <li>Brand: Product data, anonymized owner</li>
        <li>Public: Product attributes only</li>
      </ul>

      <h3>B — Blinded Deletion</h3>
      <p>
        When data is deleted, only the on-chain reference remains:
      </p>
      <pre><code>{`// After deletion
{
  "ownerName": "[REDACTED]",
  "email": "[REDACTED]",
  "_deletedAt": "2024-01-15T00:00:00Z",
  "_deletionReason": "GDPR_REQUEST"
}`}</code></pre>

      <h2>What a Deployment Must Provide</h2>
      <ul>
        <li>A legal basis and an information notice for each processing activity</li>
        <li>No personal data in product names, serial numbers or transfer descriptions sent on-chain</li>
        <li>A data retention policy, audit log included</li>
        <li>A process for requests from data subjects</li>
        <li>An impact assessment where required</li>
      </ul>

      <h2>Data Subject Rights</h2>
      <table>
        <thead>
          <tr><th>Right</th><th>In the reference API</th></tr>
        </thead>
        <tbody>
          <tr><td>Access</td><td>Account data export from the dashboard settings</td></tr>
          <tr><td>Rectification</td><td>Off-chain records can be updated</td></tr>
          <tr><td>Erasure</td><td>Account deletion from the dashboard settings; on-chain records remain</td></tr>
          <tr><td>Portability</td><td>Account export in JSON</td></tr>
        </tbody>
      </table>
    </>
  );
}
