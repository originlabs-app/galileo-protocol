import { withPageMetadata } from "@/lib/page-metadata";
export const metadata = withPageMetadata({
  alternates: { canonical: "/docs/token/ownership-transfer" },
  title: 'Ownership Transfer | Galileo Documentation',
  description: 'How ownership transfers work in Galileo tokens.',
});

export default function OwnershipTransferPage() {
  return (
    <>
      <h1>Ownership Transfer</h1>

      <p>
        Transferring a Galileo token represents a real-world ownership change.
        The contract checks the recipient and the transfer rules, then emits
        events that stay on the chain.
      </p>

      <p>
        <strong>Current state:</strong> the contracts described here are
        deployed on a public test network (Base Sepolia) and have not been
        independently audited. A transfer made through the Galileo API changes
        the record in the API database only; it does not call the contract yet.
      </p>

      <h2>Validation Sequence</h2>
      <p>
        <code>transfer()</code> and <code>transferWithReason()</code> pass through this sequence:
      </p>
      <ol>
        <li><strong>Token Pause Check</strong>: <code>token.paused() == false</code></li>
        <li><strong>Sender Freeze Check</strong>: <code>token.isFrozen(from) == false</code></li>
        <li><strong>Receiver Freeze Check</strong>: <code>token.isFrozen(to) == false</code></li>
        <li><strong>Decommission Check</strong>: <code>token.isDecommissioned() == false</code></li>
        <li><strong>Sender Balance Check</strong>: Unfrozen balance sufficient</li>
        <li><strong>Identity Registry</strong>: <code>identityRegistry.isVerified(to) == true</code></li>
        <li><strong>Compliance Modules</strong>: Every module attached to the token approves via <code>compliance.canTransfer()</code></li>
        <li><strong>Execute Transfer</strong>: Balances updated, <code>Transfer</code> emitted</li>
        <li><strong>Post-Transfer</strong>: <code>compliance.transferred()</code> notifies modules</li>
      </ol>

      <h2>Transfer Types</h2>

      <h3>Standard Transfer</h3>
      <p>
        Normal ownership change between verified participants:
      </p>
      <pre><code>{`function transfer(address to, uint256 amount) external returns (bool);`}</code></pre>

      <h3>Transfer with Reason</h3>
      <p>
        Transfer with a reason code recorded in the event. The contract accepts
        seven codes (<code>SALE</code>, <code>GIFT</code>, <code>INHERITANCE</code>,{' '}
        <code>WARRANTY_CLAIM</code>, <code>SERVICE_TRANSFER</code>, <code>AUCTION</code>,{' '}
        <code>LOAN</code>) and rejects any other value:
      </p>
      <pre><code>{`function transferWithReason(
    address to,
    uint256 amount,
    bytes32 reasonCode,
    string calldata reasonDescription
) external returns (bool);

// Fictional example
token.transferWithReason(
    buyerAddress,
    1,
    keccak256("SALE"),
    "Private sale via Example Marketplace #ORD-12345"
);`}</code></pre>

      <h3>Forced Transfer</h3>
      <p>
        Transfer made by an address with the Agent role. The recipient must still
        pass the identity and compliance checks:
      </p>
      <pre><code>{`function forcedTransfer(
    address from,
    address to,
    uint256 amount
) external returns (bool);`}</code></pre>

      <h3>Recovery Transfer</h3>
      <p>
        Move the token to a new wallet of the same identity (requires the Agent role):
      </p>
      <pre><code>{`function recoveryAddress(
    address lostWallet,
    address newWallet,
    address investorOnchainID
) external returns (bool);`}</code></pre>

      <h2>Events</h2>
      <pre><code>{`// Standard ERC-20 transfer
event Transfer(
    address indexed from,
    address indexed to,
    uint256 amount
);

// Extended transfer with reason
event TransferWithReason(
    address indexed from,
    address indexed to,
    uint256 amount,
    bytes32 indexed reasonCode,
    string reasonDescription
);

// Recovery transfer
event RecoverySuccess(
    address indexed lostWallet,
    address indexed newWallet,
    address indexed investorOnchainID
);`}</code></pre>

      <h2>Off-Chain Sync</h2>
      <p>
        The specification describes these steps after an on-chain transfer. They
        are not implemented yet:
      </p>
      <ol>
        <li>Transfer event indexed by event listener</li>
        <li>EPCIS TransactionEvent created</li>
        <li>DPP owner reference updated</li>
        <li>Previous owner&apos;s access revoked (configurable)</li>
      </ol>

      <h2>Errors</h2>
      <p>
        <code>InvalidReasonCode</code> is a custom error. The other checks revert
        with a text message:
      </p>
      <table>
        <thead>
          <tr><th>Error</th><th>Meaning</th></tr>
        </thead>
        <tbody>
          <tr><td>InvalidReasonCode(bytes32)</td><td>Reason code is not one of the seven accepted codes</td></tr>
          <tr><td>Pausable: paused</td><td>Token is paused</td></tr>
          <tr><td>wallet is frozen</td><td>Sender or recipient address is frozen</td></tr>
          <tr><td>Token decommissioned</td><td>Product has been retired</td></tr>
          <tr><td>Insufficient Balance</td><td>Unfrozen balance is too low</td></tr>
          <tr><td>Transfer not possible</td><td>Recipient not verified, or a compliance module refused</td></tr>
        </tbody>
      </table>
    </>
  );
}
