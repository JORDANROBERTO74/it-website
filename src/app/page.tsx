"use client";

import { Navbar } from "@/components/marketing/navbar";
import { HeroSection } from "@/components/marketing/hero-section";
import { SocialProof } from "@/components/marketing/social-proof";
import { RiceMethodology } from "@/components/marketing/rice-methodology";
import { RoiCalculator } from "@/components/marketing/roi-calculator";
import { McpIntegrations } from "@/components/marketing/mcp-integrations";
import { ComparisonTable } from "@/components/marketing/comparison-table";
import { Footer } from "@/components/marketing/footer";
import { ScrollProgress } from "@/components/marketing/scroll-progress";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950">
      <ScrollProgress />
      <Navbar />
      <HeroSection />
      <SocialProof />
      <RiceMethodology />
      
      {/* ROI Calculator Section */}
      <section id="pricing" className="py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-4xl">
            <RoiCalculator />
          </div>
        </div>
      </section>

      <McpIntegrations />
      <ComparisonTable />
      <Footer />
    </div>
  );
}
