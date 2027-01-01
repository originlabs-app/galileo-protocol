import Link from "next/link";
import { withPageMetadata } from "@/lib/page-metadata";
export const metadata = withPageMetadata({
  alternates: { canonical: "/docs/compliance/espr" },
  title: "ESPR Guide | Galileo Documentation",
  description: "How the Galileo passport schema relates to the ESPR framework regulation.",
});

export default function ESPRGuidePage() {
  return (
    <>
      <h1>ESPR Readiness Guide</h1>

      <p>
        The Ecodesign for Sustainable Products Regulation (ESPR),{" "}
        <a href="https://eur-lex.europa.eu/eli/reg/2024/1781/oj/eng">
          Regulation (EU) 2024/1781
        </a>
        , creates the framework for Digital Product Passports. The data required
        and the dates are set for each product group by delegated acts. None has
        been adopted yet for textiles or leather goods, so no passport can claim
        conformity for these products today. Galileo&apos;s DPP schema is
        designed for the framework and will need to follow the final rules.
      </p>

      <h2>Data Covered by the Galileo Schema</h2>
      <p>
        The schema anticipates the kinds of data named in the framework. The
        delegated act of each product group will decide which are mandatory:
      </p>
      <ul>
        <li>Product identification (GTIN, serial number)</li>
        <li>Manufacturer information</li>
        <li>Material composition</li>
        <li>Carbon footprint data</li>
        <li>Repair and recycling information</li>
        <li>Declarations of conformity</li>
      </ul>

      <h2>Galileo DPP Schema</h2>
      <p>
        <em>
          Fictional example, simplified. The <code>vocab</code> address is an
          illustrative URL, not live yet.
        </em>
      </p>
      <pre>
        <code>{`{
  "@context": "https://vocab.galileoprotocol.io/contexts/galileo.jsonld",
  "@type": "DigitalProductPassport",

  // Identification
  "gtin": "00614141123452",
  "serialNumber": "ABC123",
  "batchNumber": "LOT456",

  // Manufacturer
  "manufacturer": {
    "name": "Maison Aurelle",
    "did": "did:galileo:brand:maison-aurelle",
    "address": "Paris, France"
  },

  // Materials
  "materials": [{
    "type": "Leather",
    "percentage": 85,
    "origin": "France",
    "certified": true,
    "certificationBody": "Example Certification Body"
  }],

  // Sustainability
  "carbonFootprint": {
    "value": 12.5,
    "unit": "kgCO2e",
    "scope": ["Scope1", "Scope2", "Scope3"]
  },

  // Repair
  "repairInformation": {
    "repairability": 8.5,
    "spareParts": true,
    "repairManualUrl": "https://maison-aurelle.example/repair"
  },

  // Compliance
  "complianceDeclarations": [{
    "regulation": "Regulation (EU) 2024/1781",
    "status": "NOT_ASSESSED"
  }]
}`}</code>
      </pre>

      <h2>Data Carriers</h2>
      <p>
        ESPR requires a data carrier that links the physical product to its
        passport. The delegated acts will say which one for each product group.
        Galileo relies on a GS1 Digital Link URL, which these carriers can hold:
      </p>
      <ul>
        <li>
          <strong>QR Code</strong>: GS1 Digital Link URL
        </li>
        <li>
          <strong>NFC Tag</strong>: The same URL, read by touch
        </li>
        <li>
          <strong>RFID</strong>: For supply chain tracking
        </li>
      </ul>

      <h2>What to Prepare Now</h2>
      <ul>
        <li>Product data collected and sourced, materials first</li>
        <li>Data carrier chosen and tested on the product</li>
        <li>Public access endpoint configured</li>
        <li>Update mechanism for lifecycle changes</li>
        <li>Audit trail for modifications</li>
      </ul>

      <h2>Timeline</h2>
      <ul>
        <li>
          <strong>18 July 2024</strong>: ESPR enters into force
        </li>
        <li>
          <strong>20 July 2026</strong>: the{" "}
          <a href="https://single-market-economy.ec.europa.eu/news/digital-product-passport-registry-now-live-2026-07-20_en">
            EU passport registry
          </a>{" "}
          goes live
        </li>
        <li>
          <strong>15 December 2026 to 9 March 2027</strong>: public consultation
          on{" "}
          <a href="https://single-market-economy.ec.europa.eu/single-market/digital-product-passport/textile-apparel_en">
            textile apparel
          </a>
        </li>
        <li>
          <strong>Late 2027 or early 2028</strong>: adoption of the textile
          apparel act planned by the Commission; application comes later
        </li>
        <li>
          <strong>Leather goods</strong>: no delegated act adopted yet
        </li>
      </ul>
      <p>
        Further reading:{" "}
        <Link href="/blog/2026-12-17-eu-apparel-passport-consultation">
          the EU consultation on apparel passports
        </Link>
        .
      </p>
    </>
  );
}
