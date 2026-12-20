import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "./Reveal";
import { Section } from "./Section";

export default function AboutCta() {
  return (
    <Section className="pb-20 sm:pb-28">
      <Reveal>
        <div className="rounded-3xl border border-stone-200 bg-white px-6 py-12 text-center sm:px-12 sm:py-16">
          <h2 className="mx-auto max-w-2xl font-serif text-3xl leading-tight tracking-tight text-[#1C3516] sm:text-4xl">
            Ready to make the switch to sustainable supplies?
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-base leading-7 text-stone-600">
            Tell us what you need and we will send a clear quote. Or browse the range and
            order through our app.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/bulk-orders"
              className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#1C3516] px-7 text-sm font-medium text-white transition-colors hover:bg-[#244620] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C3516] sm:w-auto"
            >
              Request a bulk quote
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link
              href="/products"
              className="inline-flex h-12 w-full items-center justify-center rounded-lg border border-stone-300 bg-white px-7 text-sm font-medium text-stone-800 transition-colors hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C3516] sm:w-auto"
            >
              Explore products
            </Link>
          </div>

          <p className="mt-6 text-sm text-stone-500">
            Prefer to talk first?{" "}
            <Link
              href="/contact"
              className="font-medium text-[#1C3516] underline underline-offset-4"
            >
              Contact us
            </Link>
          </p>
        </div>
      </Reveal>
    </Section>
  );
}
