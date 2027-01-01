import Link from "next/link";
import { withPageMetadata } from "@/lib/page-metadata";
export const metadata = withPageMetadata({
  alternates: { canonical: "/docs/compliance/mica" },
  title: 'MiCA Guide | Galileo Documentation',
  description: 'What a Galileo product token is technically, and the MiCA questions to settle before using one.',
});

export default function MiCAGuidePage() {
  return (
    <>
      <h1>MiCA Guide</h1>

      <p>
        The Markets in Crypto-Assets Regulation (MiCA) is in application in the
        European Union. This page describes what a Galileo token is technically
        and lists the questions a project must settle. It is not legal advice.
      </p>

      <h2>What a Galileo Token Is</h2>
      <ul>
        <li>One ERC-3643 contract per product, with a supply of one</li>
        <li>It represents the passport of a single object</li>
        <li>Transfers are restricted to wallets with a verified identity</li>
        <li>Today it exists only on a public test network (Base Sepolia)</li>
      </ul>

      <h2>Classification</h2>
      <p>
        How such a token is classified depends on the use case and the
        jurisdiction. MiCA excludes crypto-assets that are unique and not
        fungible, but a serial number alone does not settle the question: what
        the token gives access to, and how it is offered, count too. See{' '}
        <a href="https://www.esma.europa.eu/publications-and-data/interactive-single-rulebook/mica/article-2-scope">
          Article 2 of MiCA
        </a>
        .
      </p>

      <h2>White Paper</h2>
      <p>
        A Digital Product Passport describes a product. It does not replace the
        crypto-asset white paper that MiCA requires for some offers. If a project
        falls in scope, the white paper is a separate document with its own
        content and notification rules:
      </p>
      <ul>
        <li>
          <a href="https://www.esma.europa.eu/publications-and-data/interactive-single-rulebook/mica/article-4-offers-public-crypto-assets-other">
            Article 4, offers to the public
          </a>
        </li>
        <li>
          <a href="https://www.esma.europa.eu/publications-and-data/interactive-single-rulebook/mica/article-6-content-and-form-crypto-asset">
            Article 6, content and form of the white paper
          </a>
        </li>
        <li>
          <a href="https://www.esma.europa.eu/publications-and-data/interactive-single-rulebook/mica/article-8-notification-crypto-asset-white">
            Article 8, notification of the white paper
          </a>
        </li>
      </ul>

      <h2>Service Providers</h2>
      <p>
        Custody, exchange and transfer services for crypto-assets in scope are
        reserved for authorized providers, or for financial institutions that used the
        notification route. Galileo is software and holds no such
        authorization. The contracts offer two technical controls that an operator
        can use:
      </p>
      <ul>
        <li>Identity claims required from every recipient</li>
        <li>An optional module that restricts recipients by country</li>
      </ul>
      <p>
        Galileo does not implement the exchange of originator and beneficiary data
        (Travel Rule).
      </p>

      <h2>Questions to Settle</h2>
      <ul>
        <li>Does the token give a right other than access to the passport?</li>
        <li>Is it offered to the public, and in which countries?</li>
        <li>Who holds the wallets, the customer or a provider?</li>
        <li>Can tokens be exchanged for one another or traded as a series?</li>
      </ul>

      <h2>Timeline</h2>
      <ul>
        <li><strong>June 2023</strong>: MiCA enters into force</li>
        <li><strong>30 June 2024</strong>: rules on stablecoins apply</li>
        <li><strong>30 December 2024</strong>: full application</li>
        <li><strong>1 July 2026</strong>: end of the longest transitional period for existing service providers</li>
      </ul>
      <p>
        Further reading:{' '}
        <Link href="/blog/2026-08-25-mica-transitional-period-rwa">
          what the end of the transitional period changes
        </Link>
        .
      </p>
    </>
  );
}
