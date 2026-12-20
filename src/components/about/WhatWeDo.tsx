import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "./Reveal";
import { Section, SectionHeading } from "./Section";
import { offerings } from "@/data/data";

export default function WhatWeDo() {
  return (
    <Section>
      <SectionHeading
        eyebrow="What we do"
        title="Everything a busy kitchen, venue or office needs, in one place"
        description="From the plate on the table to the liquid that cleans it, we supply sustainable essentials for hospitality and institutions."
      />

      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {offerings.map(({ icon: Icon, title, text, href, cta }, i) => (
          <li key={title}>
            <Reveal delay={i * 100} className="h-full">
              <article className="group flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-6 transition-[translate,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-[#1C3516]/30 hover:shadow-lg">
                <div className="flex size-12 items-center justify-center rounded-xl bg-[#1C3516]/10 text-[#1C3516] transition-colors duration-300 group-hover:bg-[#1C3516] group-hover:text-white">
                  <Icon className="size-6" />
                </div>
                <h3 className="mt-5 font-serif text-xl leading-snug text-[#1C3516]">
                  {title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-stone-600">{text}</p>

                {href && cta && (
                  <Link
                    href={href}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#1C3516] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1C3516]"
                  >
                    <span className="underline-offset-4 group-hover:underline">{cta}</span>
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                )}
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
