import { withPageMetadata } from "@/lib/page-metadata";
export const metadata = withPageMetadata({
  alternates: { canonical: "/docs/identity/onchainid" },
  title: 'ONCHAINID | Galileo Documentation',
  description: 'On-chain identity contracts for participant verification.',
});

export default function OnchainIDPage() {
  return (
    <>
      <h1>ONCHAINID Integration</h1>

      <p>
        ONCHAINID provides on-chain identity contracts that store verifiable claims
        about participants. Galileo uses ONCHAINID to check the
        recipient of a token transfer.
      </p>

      <h2>Claim Topics</h2>
      <p>
        Galileo defines 12 standard claim topics. A topic ID is not a small
        number: it is the keccak256 hash of the topic name, read as a{' '}
        <code>uint256</code>.
      </p>
      <pre><code>{`// KYC_BASIC
uint256(keccak256("galileo.kyc.basic"))
// = 0xd89b93fafd03b627c912eb1e18654cf100b9b5aad98e9b4f189134ae5581c2f0`}</code></pre>
      <table>
        <thead>
          <tr><th>Constant</th><th>Hashed name</th><th>Purpose</th></tr>
        </thead>
        <tbody>
          <tr><td>KYC_BASIC</td><td><code>galileo.kyc.basic</code></td><td>Identity document and liveness check</td></tr>
          <tr><td>KYC_ENHANCED</td><td><code>galileo.kyc.enhanced</code></td><td>Enhanced due diligence on an individual</td></tr>
          <tr><td>KYB_VERIFIED</td><td><code>galileo.kyb.verified</code></td><td>Business identity verified</td></tr>
          <tr><td>KYC_EU_MIFID</td><td><code>galileo.kyc.eu.mifid</code></td><td>KYC with MiFID II fields (EU)</td></tr>
          <tr><td>KYC_US_SEC</td><td><code>galileo.kyc.us.sec</code></td><td>KYC with SEC/FinCEN fields (US)</td></tr>
          <tr><td>KYC_APAC_SG</td><td><code>galileo.kyc.apac.sg</code></td><td>KYC with MAS fields (Singapore)</td></tr>
          <tr><td>AUTHORIZED_RETAILER</td><td><code>galileo.luxury.authorized_retailer</code></td><td>Retailer authorized by a brand</td></tr>
          <tr><td>SERVICE_CENTER</td><td><code>galileo.luxury.service_center</code></td><td>Authorized service center</td></tr>
          <tr><td>AUTHENTICATOR</td><td><code>galileo.luxury.authenticator</code></td><td>Third-party authenticator</td></tr>
          <tr><td>AUCTION_HOUSE</td><td><code>galileo.luxury.auction_house</code></td><td>Authorized auction house</td></tr>
          <tr><td>ORIGIN_CERTIFIED</td><td><code>galileo.heritage.origin_certified</code></td><td>Origin certified</td></tr>
          <tr><td>AUTHENTICITY_VERIFIED</td><td><code>galileo.heritage.authenticity_verified</code></td><td>Authenticity verified</td></tr>
        </tbody>
      </table>
      <p>
        All values are in the <code>GalileoClaimTopics</code> library of the{' '}
        <a href="https://github.com/originlabs-app/galileo-protocol/blob/main/contracts/src/interfaces/identity/IClaimTopicsRegistry.sol">
          claim topics contract
        </a>
        . The registry administrator chooses which topics a recipient must hold.
      </p>

      <h2>Identity Contract</h2>
      <p>
        Each participant deploys an Identity contract using CREATE2 for deterministic addresses:
      </p>
      <pre><code>{`interface IIdentity {
    function addClaim(
        uint256 topic,
        uint256 scheme,
        address issuer,
        bytes calldata signature,
        bytes calldata data,
        string calldata uri
    ) external returns (bytes32 claimId);

    function getClaim(bytes32 claimId)
        external view returns (
            uint256 topic,
            uint256 scheme,
            address issuer,
            bytes memory signature,
            bytes memory data,
            string memory uri
        );

    function getClaimIdsByTopic(uint256 topic)
        external view returns (bytes32[] memory);
}`}</code></pre>

      <h2>Trusted Issuers</h2>
      <p>
        Claims are only valid if issued by trusted issuers registered in the
        TrustedIssuersRegistry:
      </p>
      <ul>
        <li>KYC providers (fictional example: Example KYC Provider)</li>
        <li>Accreditation bodies</li>
        <li>Brand verification services</li>
      </ul>

      <h2>Transfer Verification Flow</h2>
      <ol>
        <li>Token transfer initiated</li>
        <li>Identity registry looks up the receiver&apos;s ONCHAINID</li>
        <li>Each required claim topic checked (for example KYC_BASIC)</li>
        <li>Issuer checked against TrustedIssuersRegistry, claim validity checked with the issuer</li>
        <li>Compliance contract consulted</li>
        <li>Transfer approved or rejected</li>
      </ol>

      <h2>Privacy Considerations</h2>
      <p>
        The specification aims for minimal disclosure:
      </p>
      <ul>
        <li>Claim data can be hashed (only hash stored on-chain)</li>
        <li>Actual data stored off-chain with controlled access</li>
      </ul>
    </>
  );
}
