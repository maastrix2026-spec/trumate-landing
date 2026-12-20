import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "./Reveal";
import { Section, SectionHeading } from "./Section";
import { trustPoints } from "@/data/data";

export default function WhyTrustUs() {
  return (
    <Section id="trust">
      <div className="relative overflow-hidden rounded-3xl bg-[#1C3516] px-6 py-12 sm:px-10 sm:py-16 lg:px-16">
        {/* Soft light in the corner for depth */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-[#D9822B]/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 -left-24 size-96 rounded-full bg-[#2F5A24]/60 blur-3xl"
        />

        <div className="relative grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionHeading
              tone="light"
              eyebrow="Why trust us"
              title="Quality you can check, support you can reach"
              description="Our core principles make sure every product leaving our warehouse meets a high standard of quality and ecological safety."
            />
            <Reveal delay={150}>
              <Link
                href="/contact"
                className="group mt-8 inline-flex h-12 items-center gap-2 rounded-lg bg-amber-50 px-6 text-sm font-medium text-[#1C3516] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-100"
              >
                Talk to our team
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2">
            {trustPoints.map(({ icon: Icon, title, text }, i) => (
              <li key={title}>
                <Reveal delay={i * 90} className="h-full">
                  <div className="h-full rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10 transition-colors duration-300 hover:bg-white/10">
                    <div className="flex size-10 items-center justify-center rounded-full bg-white/10 text-amber-200">
                      <Icon className="size-5" />
                    </div>
                    <h3 className="mt-4 font-serif text-lg text-amber-100">{title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-stone-300">{text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
