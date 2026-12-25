import { ratingSummary, stats } from "@/data/data";
import CountUp from "./CountUp";
import Reveal from "./Reveal";
import StarRating from "./StarRating";

export default function StatsStrip() {
  return (
    <section className="pb-4">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-stone-200 bg-stone-200 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col bg-white px-5 py-7 sm:px-7 sm:py-9"
              >
                <dt className="order-2 mt-1 text-sm text-stone-600">{stat.label}</dt>
                <dd className="font-serif text-4xl text-[#1C3516] sm:text-5xl">
                  <CountUp
                    value={stat.value}
                    suffix={stat.suffix}
                    decimals={stat.decimals}
                  />
                </dd>
              </div>
            ))}

            {/* Rating comes straight from the testimonials, so it can never disagree with them */}
            <div className="flex flex-col bg-white px-5 py-7 sm:px-7 sm:py-9">
              <dt className="order-2 mt-1 text-sm text-stone-600">
                Average client rating
                <span className="text-stone-400"> ({ratingSummary.total} reviews)</span>
              </dt>
              <dd className="font-serif text-4xl text-[#1C3516] sm:text-5xl">
                <CountUp value={ratingSummary.average} decimals={1} />
                <span className="ml-1 text-lg text-stone-400 sm:text-xl">/ 5</span>
                <StarRating value={ratingSummary.average} size={15} className="mt-2 flex" />
              </dd>
            </div>
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
