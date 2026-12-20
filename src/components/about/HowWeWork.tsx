import { steps } from "@/data/data";
import Reveal from "./Reveal";
import { Section, SectionHeading } from "./Section";
import StepsLine from "./StepsLine";

export default function HowWeWork() {
  return (
    <Section id="how-we-work">
      <SectionHeading
        eyebrow="How we work"
        title="From your first message to your next reorder"
        description="A simple, transparent process, so you always know what happens next."
        align="center"
      />

      <ol className="relative mt-14 grid gap-9 lg:grid-cols-5 lg:gap-4">
        {/* Vertical line on mobile, animated horizontal line on desktop */}
        <div
          aria-hidden
          className="absolute bottom-6 left-6 top-6 w-px bg-stone-300 lg:hidden"
        />
        <StepsLine />

        {steps.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className="relative">
            <Reveal
              delay={i * 140}
              className="flex gap-5 lg:flex-col lg:items-center lg:gap-5 lg:text-center"
            >
              <div className="relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full bg-[#1C3516] text-white ring-8 ring-[#F3F4EF]">
                <Icon className="size-5" />
                <span className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-[#D9822B] text-[11px] font-semibold text-white">
                  {i + 1}
                </span>
              </div>

              <div className="lg:max-w-[22ch]">
                <h3 className="font-medium text-stone-900">{title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-stone-600">{text}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
