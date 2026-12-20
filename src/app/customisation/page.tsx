import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Package,
  Palette,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "Customisation & Branded Packaging | Trumate Group",
  description:
    "Customised eco-friendly plates, branded tissues, bespoke gift packing, and corporate gift hampers tailored for hotels, restaurants, events, and enterprises.",
  alternates: {
    canonical: "https://trumategroup.com/customisation",
  },
  openGraph: {
    title: "Customisation & Branded Packaging | Trumate Group",
    description:
      "Elevate your brand with custom-printed biodegradable plates, tissues, gift packing, and corporate gift hampers.",
    url: "https://trumategroup.com/customisation",
    siteName: "Trumate Group",
    type: "website",
    images: [
      {
        url: "https://trumategroup.com/logo.png",
        width: 800,
        height: 600,
        alt: "Trumate Group Customisation & Branded Packaging",
      },
    ],
  },
};

const STORIES = [
  {
    id: "plates",
    eyebrow: "Chapter 01 • Branded Tableware",
    title: "Customised Plates & Eco Servingware",
    story:
      "Every meal your guests enjoy is a brand touchpoint. We customise biodegradable bagasse and eco-friendly plates with clean food-safe embossing, rim detailing, and brand-ready presentation so restaurants, caterers, and luxury events leave a lasting impression.",
    highlights: [
      "Custom logo embossing & minimalist rim branding",
      "Food-grade, compostable & sturdy for hot/cold dishes",
      "Multiple diameters and compartment options for catering",
    ],
    image: "/customisation/custom-plates.png",
    imageAlt: "Customised biodegradable eco-friendly plates with brand styling",
    ctaLabel: "Enquire for Custom Plates",
    ctaHref: "/bulk-orders?custom=plates",
  },
  {
    id: "tissues",
    eyebrow: "Chapter 02 • Signature Dining Details",
    title: "Custom-Printed Tissues & Napkins",
    story:
      "From café counters to five-star banquets, branded tissues turn an everyday essential into a refined statement. We match your brand colours, typography, and monogram placement across soft, absorbent, eco-conscious paper stocks.",
    highlights: [
      "1-ply, 2-ply & luxury airlaid napkin options",
      "Soy-based, crisp single or multi-colour logo printing",
      "Ideal for hotels, QSR chains, weddings & cafés",
    ],
    image: "/customisation/custom-tissues.png",
    imageAlt: "Custom-printed branded napkins and tissues for hospitality",
    ctaLabel: "Enquire for Custom Tissues",
    ctaHref: "/bulk-orders?custom=tissues",
  },
  {
    id: "gift-packing",
    eyebrow: "Chapter 03 • Memorable Unboxing",
    title: "Bespoke Gift Packing & Sleeves",
    story:
      "Presentation transforms a thoughtful gift into an unforgettable experience. Our sustainable gift packing combines textured kraft boxes, custom belly bands, botanical ribbons, and tailored inserts designed to protect and showcase every item inside.",
    highlights: [
      "Eco-kraft rigid boxes, sleeves & custom ribbons",
      "Die-cut protective inserts tailored to your products",
      "Festive, wedding, retail & boutique packaging formats",
    ],
    image: "/customisation/custom-gift-packing.png",
    imageAlt: "Bespoke eco-friendly gift packing box with ribbon and sleeve",
    ctaLabel: "Enquire for Gift Packing",
    ctaHref: "/bulk-orders?custom=gift-packing",
  },
  {
    id: "corporate-gifting",
    eyebrow: "Chapter 04 • Enterprise Gifting",
    title: "Customised Corporate Gift Packing",
    story:
      "Whether welcoming new hires, thanking valued clients, or celebrating annual milestones, our end-to-end corporate gift packing reflects your organisation's standards. We curate, brand, assemble, and pack complete hampers ready for direct distribution.",
    highlights: [
      "Onboarding kits, festive hampers & executive gift boxes",
      "Co-branded outer boxes, greeting cards & keepsake items",
      "Bulk fulfilment with consistent enterprise-grade QC",
    ],
    image: "/customisation/custom-corporate-hampers.png",
    imageAlt: "Customised corporate gift hampers with Trumate eco packaging",
    ctaLabel: "Plan Corporate Hampers",
    ctaHref: "/bulk-orders?custom=corporate-gifting",
  },
];

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Share Your Vision",
    description:
      "Tell us your product type, approximate quantity, brand guidelines, and target delivery date.",
    icon: Palette,
  },
  {
    step: "02",
    title: "Design & Sample Approval",
    description:
      "Our team prepares digital mockups and physical pre-production samples so you approve every detail first.",
    icon: Sparkles,
  },
  {
    step: "03",
    title: "Precision Production & QC",
    description:
      "We manufacture and pack using food-safe, sustainable materials with strict print and finish checks.",
    icon: ShieldCheck,
  },
  {
    step: "04",
    title: "Safe Bulk Delivery",
    description:
      "Palletised or boxed carefully and dispatched on schedule to your hotel, office, warehouse, or event venue.",
    icon: Truck,
  },
];

export default function CustomisationPage() {
  return (
    <>
    <Header/>
    <main className="min-h-screen bg-[#FAF9F5] text-[#18230F]">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-stone-200/70 bg-[#F3F4EF]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#1C3516]/20 bg-white/80 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#1C3516] uppercase">
              <Package className="size-3.5" />
              Tailored Brand Solutions
            </span>

            <h1 className="mt-6 font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-[#1C3516] sm:text-5xl lg:text-6xl">
              Crafted to Carry Your Brand Story
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-stone-600 sm:text-lg">
              From customised eco-friendly plates and printed tissues to bespoke
              gift packing and enterprise corporate hampers — Trumate helps
              brands turn everyday hospitality essentials into unforgettable
              experiences.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/bulk-orders"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#1C3516] px-6 text-sm font-medium text-white transition-colors hover:bg-[#244620]"
              >
                Start a Custom Order
                <ArrowRight className="size-4" />
              </Link>
              <a
                href="#stories"
                className="inline-flex h-12 items-center justify-center rounded-lg border border-stone-300 bg-white px-6 text-sm font-medium text-[#18230F] transition-colors hover:bg-stone-50"
              >
                Explore Capabilities
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-stone-600">
              <span>• Eco-Friendly Materials</span>
              <span>• Custom Branding &amp; Sizing</span>
              <span>• Enterprise Bulk Fulfilment</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xl">
              <Image
                src="/customisation/custom-corporate-hampers.png"
                alt="Trumate customised corporate gift hampers and eco packaging"
                fill
                priority
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Story-Style Alternating Showcase */}
      <section
        id="stories"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-10"
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.2em] text-[#1C3516] uppercase">
            What We Customise
          </p>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
            Every Detail Designed Around Your Brand
          </h2>
          <p className="mt-3 text-sm leading-6 text-stone-600 sm:text-base">
            Explore how we partner with hotels, restaurants, retailers, and
            corporate teams to deliver cohesive, sustainable custom packaging.
          </p>
        </div>

        <div className="mt-16 space-y-20 md:space-y-28">
          {STORIES.map((item, index) => {
            const isReversed = index % 2 === 1;
            return (
              <article
                key={item.id}
                className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14"
              >
                {/* Image Side */}
                <div
                  className={`lg:col-span-6 ${isReversed ? "lg:order-2" : ""}`}
                >
                  <div className="group relative aspect-[4/3] overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
                    <Image
                      src={item.image}
                      alt={item.imageAlt}
                      fill
                      sizes="(min-width: 1024px) 48vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                </div>

                {/* Story Side */}
                <div
                  className={`lg:col-span-6 ${isReversed ? "lg:order-1" : ""}`}
                >
                  <span className="text-xs font-bold tracking-[0.18em] text-[#1C3516] uppercase">
                    {item.eyebrow}
                  </span>
                  <h3 className="mt-3 font-serif text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">
                    {item.title}
                  </h3>
                  <p className="mt-4 text-sm leading-7 text-stone-600 sm:text-base">
                    {item.story}
                  </p>

                  <ul className="mt-6 space-y-2.5">
                    {item.highlights.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm text-stone-700"
                      >
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#1C3516]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8">
                    <Link
                      href={item.ctaHref}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#1C3516] underline-offset-4 transition-all hover:gap-3 hover:underline"
                    >
                      {item.ctaLabel}
                      <ArrowRight className="size-4" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* How We Help (4-Step Process) */}
      <section className="border-y border-stone-200/70 bg-[#F3F4EF]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] text-[#1C3516] uppercase">
              How We Help
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
              From Concept to Doorstep Delivery
            </h2>
            <p className="mt-3 text-sm leading-6 text-stone-600 sm:text-base">
              Our structured B2B customisation workflow keeps timelines clear,
              quality consistent, and approvals effortless.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map(({ step, title, description, icon: Icon }) => (
              <div
                key={step}
                className="flex flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-[#1C3516]/10 text-[#1C3516]">
                    <Icon className="size-5" />
                  </div>
                  <span className="font-serif text-2xl font-semibold text-stone-300">
                    {step}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-semibold text-stone-900">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-stone-600">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enterprise Call to Action */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-10">
        <div className="relative overflow-hidden rounded-3xl bg-[#1C3516] px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <div className="mx-auto max-w-2xl">
            <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              Ready to Customise Your Packaging?
            </h2>
            <p className="mt-4 text-sm leading-6 text-stone-200 sm:text-base">
              Share your requirements for custom plates, printed tissues, gift
              packing, or corporate hampers. Our team will get back to you with
              options, MOQs, and pricing.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/bulk-orders"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white px-7 text-sm font-semibold text-[#1C3516] transition-colors hover:bg-stone-100"
              >
                Request Custom Quote
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-12 items-center justify-center rounded-lg border border-white/30 px-7 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Contact Our Team
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
    </>

  );
}