import { withPageMetadata } from "@/lib/page-metadata";
import { GovernanceHero } from "@/components/governance/GovernanceHero";
import { MissionStatement } from "@/components/governance/MissionStatement";
import { GovernancePillars } from "@/components/governance/GovernancePillars";
import { LifecycleTimeline } from "@/components/governance/LifecycleTimeline";
import { TransparencyCommitment } from "@/components/governance/TransparencyCommitment";
import { QuickLinks } from "@/components/governance/QuickLinks";
import { Footer } from "@/components/layout/Footer";

export const metadata = withPageMetadata({
  alternates: { canonical: "/governance" },
  title: "Governance",
  description:
    "The governance model proposed for the Galileo Protocol: a neutral framework for competing luxury brands, set out in a draft charter that is not ratified yet.",
});

export default function GovernancePage() {
  return (
    <main className="ocean-background pt-20">
      <GovernanceHero />
      <MissionStatement />
      <GovernancePillars />
      <LifecycleTimeline />
      <TransparencyCommitment />
      <QuickLinks />
      <Footer />
    </main>
  );
}
