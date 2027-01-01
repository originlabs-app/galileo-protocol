import { withPageMetadata } from "@/lib/page-metadata";
export const metadata = withPageMetadata({
  alternates: { canonical: "/docs/compliance" },
  title: 'Compliance | Galileo Documentation',
  description: 'How the Galileo design relates to GDPR, MiCA, and ESPR.',
});

export default function CompliancePage() {
  return (
    <>
      <h1>Compliance Overview</h1>

      <p>
        Galileo is designed with three EU regulations in mind. This section
        explains what the design does for each of them and what remains the
        responsibility of whoever deploys it. It is technical documentation, not
        legal advice, and no authority has assessed or certified Galileo.
      </p>

      <h2>Regulatory Landscape</h2>
      <table>
        <thead>
          <tr><th>Regulation</th><th>Scope</th><th>Application</th><th>Galileo</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>GDPR</td>
            <td>Personal data protection</td>
            <td>In application since May 2018</td>
            <td>Designed to keep personal data off-chain</td>
          </tr>
          <tr>
            <td>MiCA</td>
            <td>Crypto-assets</td>
            <td>In application since December 2024, transitional period ended on 1 July 2026</td>
            <td>Classification depends on the use case</td>
          </tr>
          <tr>
            <td>ESPR</td>
            <td>Digital Product Passports</td>
            <td>Set per product group; no rules adopted yet for textiles or leather goods</td>
            <td>Schemas designed for the framework regulation</td>
          </tr>
        </tbody>
      </table>

      <h2>GDPR</h2>
      <p>
        The General Data Protection Regulation requires personal data minimization
        and the right to erasure. The Galileo design supports both through:
      </p>
      <ul>
        <li><strong>CRAB Model</strong>: Hash on-chain, data off-chain</li>
        <li><strong>Blinded Deletion</strong>: Remove the data, keep the proof</li>
        <li><strong>Access Control</strong>: Role-based data access</li>
      </ul>
      <p><a href="/docs/compliance/gdpr">Read the full GDPR guide</a></p>

      <h2>MiCA</h2>
      <p>
        Each Galileo token is an ERC-3643 contract with a supply of one that
        represents the passport of a single object. Whether the Markets in
        Crypto-Assets regulation applies to it depends on the use case and the
        jurisdiction. A Digital Product Passport does not replace a MiCA white
        paper.
      </p>
      <p><a href="/docs/compliance/mica">Read the full MiCA guide</a></p>

      <h2>ESPR</h2>
      <p>
        The Ecodesign for Sustainable Products Regulation is the framework for
        Digital Product Passports. Galileo&apos;s DPP schema is designed for it:
      </p>
      <ul>
        <li><strong>Data fields</strong>: Identification, materials, repair and sustainability data, to be aligned with the final rules of each product group</li>
        <li><strong>Data carriers</strong>: GS1 Digital Link URL, which a QR code or an NFC tag can hold</li>
        <li><strong>Accessibility</strong>: Public product data readable without an account</li>
      </ul>
      <p><a href="/docs/compliance/espr">Read the full ESPR guide</a></p>
    </>
  );
}
