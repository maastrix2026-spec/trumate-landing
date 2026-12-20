import Link from "next/link";
import { ArrowRight, Leaf } from "lucide-react";
import Reveal from "./Reveal";
import { heroHighlights } from "@/data/data";

export default function AboutHero() {
  return (
    <section className="relative overflow-hidden">
      {/* Decorative leaf, purely visual */}
      <Leaf
        aria-hidden
        strokeWidth={0.5}
        className="pointer-events-none absolute -right-24 -top-16 size-[30rem] rotate-12 text-[#1C3516]/[0.07]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:px-10">
        <div>
          <Reveal>
            <p className="mb-5 flex items-center gap-2 text-sm font-medium text-[#2F5A24]">
              <Leaf className="size-4" />
              Our story and mission
            </p>
          </Reveal>

          <Reveal delay={100}>
            <h1 className="font-serif text-4xl leading-[1.05] tracking-tight text-[#1C3516] sm:text-5xl lg:text-6xl">
              Sustainable tableware, rooted in{" "}
              <em className="italic text-[#2F5A24]">earth-friendly innovation.</em>
            </h1>
          </Reveal>

          <Reveal delay={200}>
            <p className="mt-6 max-w-xl text-base leading-7 text-stone-600 sm:text-lg sm:leading-8">
              Trumate was founded with a clear vision: to eliminate single-use plastics and
              empower eco-conscious living through premium, 100% biodegradable tableware,
              supplied to the people who serve food and run spaces every day.
            </p>
          </Reveal>

          <Reveal delay={300}>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/bulk-orders"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#1C3516] px-6 text-sm font-medium text-white transition-colors hover:bg-[#244620] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C3516]"
              >
                Request a bulk quote
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/products"
                className="inline-flex h-12 items-center justify-center rounded-lg border border-stone-300 bg-white px-6 text-sm font-medium text-stone-800 transition-colors hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C3516]"
              >
                Explore products
              </Link>
            </div>
          </Reveal>
        </div>

        <ul className="space-y-3">
          {heroHighlights.map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <Reveal direction="right" delay={250 + i * 120}>
                <div className="flex gap-4 rounded-2xl border border-stone-200 bg-white p-5 transition-[translate,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#1C3516]/10 text-[#1C3516]">
                    <Icon className="size-5" />
                  </div>
                  <div>
                    <h3 className="font-medium text-stone-900">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-stone-600">{text}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
