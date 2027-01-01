import { withPageMetadata } from "@/lib/page-metadata";
export const metadata = withPageMetadata({
  alternates: { canonical: "/docs/quick-start" },
  title: "Quick Start | Galileo Documentation",
  description:
    "Run the Galileo API, dashboard and verifier on your machine and create a first Digital Product Passport.",
});

const REPO = "https://github.com/originlabs-app/galileo-protocol";

export default function QuickStartPage() {
  return (
    <>
      <h1>Quick Start</h1>

      <p>
        Run the Galileo API, dashboard and verifier on your machine, then create
        a first Digital Product Passport. Blockchain writes are off by default,
        so you need neither a wallet nor test funds.
      </p>

      <h2>1. Prerequisites</h2>
      <ul>
        <li>Node.js 22</li>
        <li>pnpm 10</li>
        <li>PostgreSQL 16, running locally</li>
      </ul>

      <h2>2. Get the code</h2>
      <pre>
        <code>{`git clone ${REPO}.git
cd galileo-protocol
pnpm install`}</code>
      </pre>

      <h2>3. Configure the API</h2>
      <pre>
        <code>{`createdb galileo_dev
cp apps/api/.env.example apps/api/.env`}</code>
      </pre>
      <p>
        In <code>apps/api/.env</code>, replace <code>YOUR_USER</code> in{" "}
        <code>DATABASE_URL</code> with your local PostgreSQL user. The other
        values are development defaults: change the secrets and the seed
        password before you expose the API to anyone. Every variable is
        described in{" "}
        <a href={`${REPO}/blob/main/apps/api/.env.example`}>.env.example</a>.
      </p>

      <h2>4. Create the tables and the sample data</h2>
      <pre>
        <code>{`pnpm --filter "@galileo/api..." build
pnpm db:push
pnpm db:seed
pnpm db:seed:demo`}</code>
      </pre>
      <p>
        The last command adds a fictional brand, Maison Aurum, with five draft
        products.
      </p>

      <h2>5. Start the applications</h2>
      <pre>
        <code>pnpm dev</code>
      </pre>
      <ul>
        <li>
          Dashboard: <code>http://localhost:3000</code>
        </li>
        <li>
          Verifier: <code>http://localhost:3001</code>
        </li>
        <li>
          API: <code>http://localhost:4000</code>, with its reference at{" "}
          <code>/docs</code>
        </li>
      </ul>
      <p>Check that the API answers:</p>
      <pre>
        <code>curl http://localhost:4000/health</code>
      </pre>

      <h2>6. Create a first passport</h2>
      <ol>
        <li>
          Open the dashboard and sign in as{" "}
          <code>operator@maison-aurum.example</code> with the password{" "}
          <code>demo-operator-password-change-me</code>.
        </li>
        <li>
          Open a draft product, for example serial number{" "}
          <code>AUR-WATCH-001</code>, and mint it.
        </li>
        <li>Read its passport through the GS1 Digital Link resolver:</li>
      </ol>
      <pre>
        <code>
          curl http://localhost:4000/01/03760401230013/21/AUR-WATCH-001
        </code>
      </pre>
      <p>
        The answer is the passport in JSON-LD. Without a configured wallet the
        mint is simulated, so the passport reports{" "}
        <code>&quot;verified&quot;: false</code>: no contract exists on a chain.
        A draft product that is not minted yet returns a 404.
      </p>

      <h2>7. Go on-chain (optional)</h2>
      <p>
        With a funded test wallet, the API deploys one ERC-3643 contract per
        product on Base Sepolia, a public test network. The{" "}
        <a href={`${REPO}/blob/main/DEPLOYMENT.md`}>deployment guide</a> lists
        the variables to set. Never use a wallet that holds real funds.
      </p>

      <h2>Next Steps</h2>
      <ul>
        <li>
          <a href="/docs/concepts">Core Concepts</a>: the terms used in the
          specifications
        </li>
        <li>
          <a href="/docs/architecture">Architecture</a>: what is on-chain and
          what is not
        </li>
        <li>
          <a href={REPO}>Source code on GitHub</a>: applications, contracts and
          specifications
        </li>
      </ul>
    </>
  );
}
