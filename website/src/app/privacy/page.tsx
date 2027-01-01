import { withPageMetadata } from "@/lib/page-metadata";
import { Footer } from "@/components/layout/Footer";

export const metadata = withPageMetadata({
  alternates: { canonical: "/privacy" },
  title: "Privacy Policy",
  description:
    "Privacy policy for galileoprotocol.io: what the website, the dashboard, the testnet faucet and the gas estimator process, and which third parties receive data.",
});

export default function PrivacyPage() {
  return (
    <main className="ocean-background pt-20">
      {/* Header */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-6 md:px-8 max-w-3xl">
          <p
            className="text-[10px] tracking-[0.4em] uppercase mb-6"
            style={{
              background: "linear-gradient(180deg, #00FFFF 0%, #00FF88 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Legal
          </p>
          <h1
            className="text-4xl md:text-5xl font-extralight text-white mb-4"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Privacy Policy
          </h1>
          <p className="text-sm text-white/40">Last updated: January 2027</p>
        </div>
      </section>

      {/* Separator */}
      <div className="h-px bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />

      {/* Content */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-6 md:px-8 max-w-3xl">
          <div className="prose">
            <h2>Overview</h2>
            <p>
              Galileo Protocol is an open-source project licensed under Apache
              2.0. This website (galileoprotocol.io) serves as the documentation
              and community hub for the protocol. This website is published by
              Galileo Network EURL, registered in Bordeaux, France (SIREN: 919
              409 862). We are committed to keeping data collection minimal and
              transparent.
            </p>

            <h2>Information We Collect</h2>
            <h3>Analytics</h3>
            <p>
              This website contains no analytics or advertising script.
            </p>

            <h3>Server Logs</h3>
            <p>
              Our hosting provider may automatically collect standard server
              logs, including IP addresses and request timestamps. These logs
              are used solely for security monitoring and are retained for no
              more than 30 days.
            </p>

            <h3>Dashboard Accounts</h3>
            <p>
              If you create an account on the Galileo dashboard, our API stores
              your e-mail address, a hash of your password, your role, the brand
              you belong to, and your wallet address if you link one or sign in
              with it. The API also keeps a log of changes made through it:
              account, action, submitted data with passwords and e-mail addresses
              removed, and IP address.
            </p>

            <h3>Testnet Faucet</h3>
            <p>
              When you request test funds on the faucet page, the wallet address
              you enter is sent to our API and used to send the transaction and
              to limit requests to one per day. The request is logged with your
              IP address. The transaction, including your wallet address, is
              public and permanent on the Base Sepolia blockchain: we cannot
              delete it.
            </p>

            <h3>Blockchain Data</h3>
            <p>
              Wallet addresses and product identifiers written to a blockchain
              are public and cannot be erased by us.
            </p>

            <h2>Cookies</h2>
            <p>
              This website does not use tracking cookies or third-party
              advertising cookies. The dashboard sets two cookies that are
              strictly necessary to keep you signed in: one lasts 15 minutes, the
              other 7 days.
            </p>

            <h2>Third-Party Services</h2>
            <p>
              Our source code is hosted on GitHub. When you interact with our
              GitHub repository, GitHub&apos;s own privacy policy applies. We do
              not embed third-party trackers, social media widgets, or
              advertising networks on this website.
            </p>
            <p>
              The gas estimator page loads live prices directly from your
              browser. While it is open, it calls the CoinGecko API
              (api.coingecko.com) and the public Base Sepolia node
              (sepolia.base.org) about every 30 seconds. These two services
              therefore receive your IP address and standard browser
              information. No other page of this website calls them.
            </p>

            <h2>Data Sharing</h2>
            <p>
              We do not sell or rent visitor data. Data reaches third parties
              only as described above: our hosting providers, the services called
              by the gas estimator, and the public blockchain.
            </p>

            <h2>Open Source Contributions</h2>
            <p>
              If you contribute to the Galileo Protocol through GitHub, your
              contributions (including your GitHub username and commit history)
              are publicly visible as part of the open-source project. This is
              standard practice for Apache 2.0 licensed projects.
            </p>

            <h2>Your Rights</h2>
            <p>
              You can export your account data or delete your account from the
              dashboard settings. Deletion does not remove the products of your
              brand or anything written to a blockchain. For any other question
              about data we may hold, please open an issue on our GitHub
              repository, without including personal data, since issues are
              public.
            </p>

            <h2>Changes to This Policy</h2>
            <p>
              We may update this privacy policy as the project evolves. Changes
              will be reflected on this page with an updated date. For
              significant changes, we will post a notice in our GitHub
              repository.
            </p>

            <h2>Contact</h2>
            <p>
              For privacy-related inquiries, please reach out through{" "}
              <a
                href="https://github.com/originlabs-app/galileo-protocol/issues"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub Issues
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
