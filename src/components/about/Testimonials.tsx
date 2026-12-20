import { Quote } from "lucide-react";
import Reveal from "./Reveal";
import { Section, SectionHeading } from "./Section";
import StarRating from "./StarRating";
import { ratingSummary, testimonials } from "@/data/data";

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default function Testimonials() {
  const { average, total, distribution } = ratingSummary;

  return (
    <Section id="reviews">
      <SectionHeading
        eyebrow="Client feedback"
        title="What our customers say"
        description="Hotels, caterers, kitchens and offices that switched to plastic-free supplies."
      />

      <div className="mt-12 grid gap-6 lg:grid-cols-[320px_1fr] lg:gap-8">
        {/* Rating summary */}
        <Reveal>
          <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-7 lg:sticky lg:top-24">
            <p className="font-serif text-6xl leading-none text-[#1C3516]">
              {average.toFixed(1)}
            </p>
            <StarRating value={average} size={20} className="mt-3 flex" />
            <p className="mt-2 text-sm text-stone-600">
              Based on {total} client {total === 1 ? "review" : "reviews"}
            </p>

            <ul className="mt-6 space-y-2.5" aria-label="Rating breakdown">
              {distribution.map(({ star, count }) => (
                <li key={star} className="flex items-center gap-3 text-sm">
                  <span className="w-8 shrink-0 text-stone-600 tabular-nums">{star} ★</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-stone-100">
                    <span
                      className="block h-full rounded-full bg-[#D9822B]"
                      style={{ width: `${(count / total) * 100}%` }}
                    />
                  </span>
                  <span className="w-5 shrink-0 text-right text-stone-500 tabular-nums">
                    {count}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        {/* Review cards */}
        <ul className="grid gap-4 sm:grid-cols-2">
          {testimonials.map((t, i) => (
            <li key={t.name}>
              <Reveal delay={(i % 2) * 100} className="h-full">
                <figure className="relative flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-6 transition-[translate,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-md">
                  <Quote
                    aria-hidden
                    className="absolute right-5 top-5 size-8 text-[#1C3516]/10"
                  />

                  <StarRating value={t.rating} size={16} className="flex" />

                  <blockquote className="mt-4 flex-1 text-[15px] leading-7 text-stone-700">
                    “{t.quote}”
                  </blockquote>

                  {t.product && (
                    <p className="mt-4 w-fit rounded-md bg-[#1C3516]/8 px-2 py-1 text-xs font-medium text-[#1C3516]">
                      {t.product}
                    </p>
                  )}

                  <figcaption className="mt-5 flex items-center gap-3 border-t border-stone-100 pt-4">
                    <span
                      aria-hidden
                      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#1C3516] text-sm font-medium text-amber-50"
                    >
                      {initials(t.name)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-stone-900">
                        {t.name}
                      </span>
                      <span className="block truncate text-xs text-stone-500">
                        {t.role}, {t.company}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
