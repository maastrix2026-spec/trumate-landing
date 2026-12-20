/**
 * All text on the About page lives here, so you can edit content without touching the layout.
 *
 * IMPORTANT: the `testimonials` below and the first three `stats` are PLACEHOLDERS.
 * Replace them with real client feedback and real figures before publishing.
 */
import {
  Building2,
  ClipboardList,
  FileText,
  Gift,
  Headphones,
  HeartHandshake,
  Leaf,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Truck,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";

/* ---------- Hero ---------- */

export const heroHighlights: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Leaf,
    title: "Plastic-free by design",
    text: "Areca palm leaf, sugarcane bagasse and natural wood replace single-use plastic.",
  },
  {
    icon: Building2,
    title: "Built for hospitality",
    text: "Supply for hotels, restaurants, caterers and institutional kitchens.",
  },
  {
    icon: Smartphone,
    title: "Order your way",
    text: "Request a bulk quote online or place orders through our mobile app.",
  },
];

/* ---------- Stats ---------- */
// TODO: replace the placeholder numbers with your real figures.
// The rating card is calculated automatically from the testimonials below.

export const stats = [
  { value: 500, suffix: "+", decimals: 0, label: "Businesses served" },
  { value: 50, suffix: "+", decimals: 0, label: "Products in our catalog" },
  { value: 15, suffix: "+", decimals: 0, label: "Cities we deliver to" },
] as const;

/* ---------- What we do ---------- */

export const offerings: {
  icon: LucideIcon;
  title: string;
  text: string;
  href?: string;
  cta?: string;
}[] = [
  {
    icon: UtensilsCrossed,
    title: "Compostable tableware",
    text: "Areca palm leaf plates, bagasse containers and natural wooden cutlery for events, homes and restaurants.",
    href: "/products?category=compostable-tableware",
    cta: "Browse tableware",
  },
  {
    icon: Sparkles,
    title: "Housekeeping and kitchen cleaning",
    text: "Dish wash liquids and surface cleaners made for everyday hospitality use.",
    href: "/products?category=housekeeping-kitchen-cleaning",
    cta: "Browse cleaning range",
  },
  {
    icon: Gift,
    title: "Corporate gift hampers",
    text: "Customised eco-friendly gift kits for employee onboarding, hotels, events and celebrations.",
    href: "/contact",
    cta: "Enquire about hampers",
  },
  {
    icon: Smartphone,
    title: "Ordering on the go",
    text: "Browse the catalog, manage bulk requirements, check live stock and place orders from our mobile app.",
  },
];

/* ---------- How we work ---------- */

export const steps: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: ClipboardList,
    title: "Share your requirement",
    text: "Tell us what you need, how much, and where it is going. Use the bulk quote form or contact us.",
  },
  {
    icon: FileText,
    title: "Get a clear quote",
    text: "We reply with per-unit pricing and availability for the products you asked about.",
  },
  {
    icon: PackageCheck,
    title: "Confirm your order",
    text: "Approve the quote and we prepare your order. Customised gift kits are arranged at this stage.",
  },
  {
    icon: Truck,
    title: "Dispatch and delivery",
    text: "Your order is packed and sent to your location, whether it is a kitchen, a venue or an office.",
  },
  {
    icon: Headphones,
    title: "Ongoing support",
    text: "Reorder easily and reach us for anything that comes up, from events to wholesale supply.",
  },
];

/* ---------- Why trust us ---------- */

export const trustPoints: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: ShieldCheck,
    title: "Tested for food service",
    text: "Food-service items are checked for leak-proof durability before they reach you.",
  },
  {
    icon: Leaf,
    title: "Zero plastic waste",
    text: "We are committed to protecting nature, with a product range built without plastic.",
  },
  {
    icon: HeartHandshake,
    title: "Dedicated support",
    text: "A real team for events, catering, wholesale and app users, not a ticket queue.",
  },
  {
    icon: FileText,
    title: "Clear, per-unit pricing",
    text: "Every product shows its price per unit, and bulk quotes spell out exactly what you pay.",
  },
  {
    icon: Building2,
    title: "Made for hospitality",
    text: "Our range is chosen for hotels, restaurants, caterers and institutional kitchens.",
  },
  {
    icon: MapPin,
    title: "Local roots",
    text: "Trumate Enterprises is based in Bhubaneswar, Odisha, and you can reach us directly.",
  },
];

/* ---------- Client feedback ---------- */
// TODO: replace these placeholder reviews with real ones (ratings are 1 to 5).

export type Testimonial = {
  name: string;
  role: string;
  company: string;
  quote: string;
  rating: number;
  product?: string;
};

export const testimonials: Testimonial[] = [
  {
    name: "Priya Nair",
    role: "Purchase Manager",
    company: "Boutique hotel",
    quote:
      "The bagasse containers hold up well with hot food, and the quality has been the same from one order to the next. Our guests notice the difference.",
    rating: 5,
    product: "Bagasse containers",
  },
  {
    name: "Rakesh Sahoo",
    role: "Owner",
    company: "Cloud kitchen",
    quote:
      "Takeaway packaging used to be our biggest headache. These are sturdy, they don't leak, and switching away from plastic was easy.",
    rating: 5,
    product: "Compostable tableware",
  },
  {
    name: "Anita Das",
    role: "Event Manager",
    company: "Events company",
    quote:
      "The areca leaf plates look premium on a buffet table. Clients ask where we source them.",
    rating: 5,
    product: "Areca palm leaf plates",
  },
  {
    name: "Sandeep Verma",
    role: "Facilities Head",
    company: "Corporate campus",
    quote:
      "The dish wash liquid cuts grease well and the lemon fragrance is pleasant. Ordering in bulk was simple.",
    rating: 4,
    product: "TruShine dish wash",
  },
  {
    name: "Meera Joshi",
    role: "HR Lead",
    company: "IT services firm",
    quote:
      "We used the eco gift kits for new joiners. They were thoughtful, well presented and delivered on time.",
    rating: 5,
    product: "Corporate gift hampers",
  },
  {
    name: "Imran Khan",
    role: "Operations Manager",
    company: "Catering company",
    quote:
      "Quotes come back quickly and the team is easy to reach when we change quantities at the last minute.",
    rating: 4,
  },
];

const total = testimonials.length;

/** Calculated from the testimonials, so the numbers on the page always match the reviews shown */
export const ratingSummary = {
  total,
  average: testimonials.reduce((sum, t) => sum + t.rating, 0) / total,
  distribution: [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: testimonials.filter((t) => t.rating === star).length,
  })),
};

/* ---------- FAQ ---------- */

export const faqs = [
  {
    q: "What are your products made from?",
    a: "Our tableware is made from natural materials such as sugarcane bagasse, areca palm leaf and wood. Each product page lists what it is made of.",
  },
  {
    q: "Can I order in bulk for my hotel, restaurant or event?",
    a: "Yes. Open any product and choose Request bulk quote, or use the Bulk Orders page. Tell us the quantity and we will reply with pricing and availability.",
  },
  {
    q: "How do I get a quote?",
    a: "Send your requirement through the bulk quote form, or contact us directly. We reply with per-unit pricing for the products you asked about.",
  },
  {
    q: "Can I order through the mobile app?",
    a: "Yes. The app lets you browse the catalog, manage bulk requirements, check live stock and place orders on the go.",
  },
  {
    q: "Do you offer customised gift hampers?",
    a: "Yes. We put together eco-friendly gift kits for employee onboarding, hotels, events and corporate celebrations. Contact us with your requirement.",
  },
];