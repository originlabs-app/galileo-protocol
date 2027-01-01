import { withPageMetadata } from "@/lib/page-metadata";
export const metadata = withPageMetadata({
  alternates: { canonical: "/docs/token" },
  title: 'Token | Galileo Documentation',
  description: 'One ERC-3643 contract per product, representing the passport of a single object.',
});

export default function TokenPage() {
  return (
    <>
      <h1>Token Architecture</h1>

      <p>
        Galileo extends ERC-3643 (T-REX). Each physical product has its own
        contract, and the single token of that contract represents the passport
        of that one object. How such a token is classified in law depends on the
        use case and the jurisdiction; this page describes only the technology.
      </p>

      <p>
        <strong>Current state:</strong> the contracts described here are
        deployed on a public test network (Base Sepolia) and have not been
        independently audited. A transfer made through the Galileo API changes
        the record in the API database only; it does not call the contract yet.
      </p>

      <h2>Single-Supply Pattern</h2>
      <p>
        Unlike fungible tokens, Galileo uses a <strong>single-supply pattern</strong>:
      </p>
      <ul>
        <li>Each product = one token contract deployment</li>
        <li>Total supply = 1, created at deployment and burned when the product is decommissioned</li>
        <li>The contract stores the product DID, GTIN and serial number</li>
      </ul>
      <p>
        One contract therefore matches one declared product. Binding it to the
        physical item depends on the data carrier placed on the item.
      </p>

      <h2>Token Interface</h2>
      <pre><code>{`interface IGalileoToken is IToken {
    // Product Metadata
    function productDID() external view returns (string memory);
    function productCategory() external view returns (string memory);
    function brandDID() external view returns (string memory);
    function productURI() external view returns (string memory);
    function gtin() external view returns (string memory);
    function serialNumber() external view returns (string memory);

    // CPO (Certified Pre-Owned) Status
    function isCPOCertified() external view returns (bool);
    function cpoCertificationDate() external view returns (uint256);
    function cpoCertifier() external view returns (address);
    function cpoCertificationURI() external view returns (string memory);

    // CPO Management (restricted)
    function certifyCPO(string calldata certificationURI) external;
    function revokeCPO(string calldata reason) external;

    // Extended Transfer
    function transferWithReason(
        address to,
        uint256 amount,
        bytes32 reasonCode,
        string calldata reasonDescription
    ) external returns (bool);

    // Lifecycle
    function isDecommissioned() external view returns (bool);
    function decommissionReason() external view returns (string memory);
}`}</code></pre>

      <h2>Compliance Modules</h2>
      <p>
        The repository includes 5 pluggable compliance modules. Products created
        through the API are deployed without any module attached:
      </p>
      <table>
        <thead>
          <tr><th>Module</th><th>Purpose</th><th>Checks</th></tr>
        </thead>
        <tbody>
          <tr><td>BrandAuthorization</td><td>Authorized retailer verification</td><td>Receiver holds an authorized retailer claim, unless peer-to-peer transfers are allowed</td></tr>
          <tr><td>CPOCertification</td><td>CPO status requirements</td><td>Resale can require a valid CPO certification</td></tr>
          <tr><td>ServiceCenter</td><td>MRO authorization</td><td>A receiving service center must be authorized</td></tr>
          <tr><td>Sanctions</td><td>Sanctions screening</td><td>Neither party flagged by the configured sanctions oracle</td></tr>
          <tr><td>Jurisdiction</td><td>Geographic restrictions</td><td>Receiver country is allowed</td></tr>
        </tbody>
      </table>

      <h2>Transfer Flow</h2>
      <ol>
        <li><strong>Initiate</strong>: Seller calls <code>transfer()</code> or <code>transferWithReason()</code></li>
        <li><strong>Identity Check</strong>: Verify the receiver&apos;s ONCHAINID</li>
        <li><strong>Compliance Check</strong>: Every attached module must approve</li>
        <li><strong>Execute</strong>: The token moves to the receiver</li>
        <li><strong>Event</strong>: Transfer emitted, plus TransferWithReason when a reason is given</li>
      </ol>

      <h2>Transfer Reason Codes</h2>
      <pre><code>{`// Accepted reason codes (keccak256 hashes), any other value is rejected
keccak256("SALE")              // Primary or secondary sale
keccak256("GIFT")              // Gift between individuals
keccak256("INHERITANCE")       // Estate/inheritance transfer
keccak256("WARRANTY_CLAIM")    // Return for warranty service
keccak256("SERVICE_TRANSFER")  // Temporary transfer for service
keccak256("AUCTION")           // Auction house transfer
keccak256("LOAN")              // Temporary transfer for display/loan`}</code></pre>

      <h2>Further Reading</h2>
      <ul>
        <li><a href="/docs/token/ownership-transfer">Ownership Transfer Specification</a></li>
        <li><a href="/docs/compliance">Compliance Overview</a></li>
      </ul>
    </>
  );
}
