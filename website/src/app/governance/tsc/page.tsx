import { withPageMetadata } from "@/lib/page-metadata";
import { TSCHero } from '@/components/governance/TSCHero';
import { CouncilSeats } from '@/components/governance/CouncilSeats';
import { SeatTypes } from '@/components/governance/SeatTypes';
import { ElectionTimeline } from '@/components/governance/ElectionTimeline';
import { ResponsibilitiesGrid } from '@/components/governance/ResponsibilitiesGrid';
import { VetoCallout } from '@/components/governance/VetoCallout';
import { Footer } from '@/components/layout/Footer';

export const metadata = withPageMetadata({
  alternates: { canonical: "/governance/tsc" },
  title: 'Technical Steering Committee | Galileo Luxury Standard',
  description: 'Proposed structure of the Galileo Technical Steering Committee: 11 seats, none filled yet. Seat composition, elections, and responsibilities set out in the draft charter.',
});

export default function TSCPage() {
  return (
    <main className="ocean-background pt-20">
      <TSCHero />
      <CouncilSeats />
      <SeatTypes />
      <ElectionTimeline />
      <ResponsibilitiesGrid />
      <VetoCallout />
      <Footer />
    </main>
  );
}
