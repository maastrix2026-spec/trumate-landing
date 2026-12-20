import type { Metadata } from "next";
import AboutCta from "@/components/about/AboutCta";
import AboutHero from "@/components/about/AboutHero";
import FaqSection from "@/components/about/FaqSection";
import HowWeWork from "@/components/about/HowWeWork";
import StatsStrip from "@/components/about/StatsStrip";
import Testimonials from "@/components/about/Testimonials";
import WhatWeDo from "@/components/about/WhatWeDo";
import WhyTrustUs from "@/components/about/WhyTrustUs";

export const metadata: Metadata = {
  title: "About Trumate | Sustainable tableware and institutional supplies",
  description:
    "Trumate supplies 100% biodegradable tableware, housekeeping essentials and eco-friendly gift hampers to hotels, caterers, restaurants and offices. See how we work and what our customers say.",
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#F3F4EF] text-[#18230F]">
      <AboutHero />
      <StatsStrip />
      <WhatWeDo />
      <HowWeWork />
      <WhyTrustUs />
      <Testimonials />
      <FaqSection />
      <AboutCta />
    </main>
  );
}