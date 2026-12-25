import Link from "next/link";
import FaqAccordion from "./FaqAccordion";
import Reveal from "./Reveal";
import { Section, SectionHeading } from "./Section";
import { faqs } from "@/data/data";

export default function FaqSection() {
  return (
    <Section id="faq">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <SectionHeading
            eyebrow="Questions"
            title="Good to know before you order"
            description="Can't find what you're looking for? We're happy to help."
          />
          <Reveal delay={120}>
            <Link
              href="/contact"
              className="mt-6 inline-block text-sm font-medium text-[#1C3516] underline underline-offset-4 hover:text-[#244620] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1C3516]"
            >
              Contact our team
            </Link>
          </Reveal>
        </div>

        <Reveal delay={100}>
          <FaqAccordion items={faqs} />
        </Reveal>
      </div>
    </Section>
  );
}
