import type { Metadata } from "next";
import ProductsView from "@/components/products/ProductsView";

export const metadata: Metadata = {
  title: "Eco Tableware & Hospitality Supplies | Trumate Group",
  description:
    "Browse compostable plates, bowls, bagasse containers, eco cutlery, and housekeeping consumables supplied in bulk to restaurants, caterers, and hotels.",
  alternates: {
    canonical: "https://trumategroup.com/products",
  },
  openGraph: {
    title: "Eco Tableware & Hospitality Supplies | Trumate Group",
    description:
      "Compostable plates, bowls, cutlery, and housekeeping consumables in bulk for hospitality and foodservice businesses.",
    url: "https://trumategroup.com/products",
    siteName: "Trumate Group",
    type: "website",
    images: [
      {
        url: "https://trumategroup.com/logo.png",
        width: 800,
        height: 600,
        alt: "Trumate Group Eco Tableware & Hospitality Supplies",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Eco Tableware & Hospitality Supplies | Trumate Group",
    description:
      "Compostable tableware and kitchen supplies in bulk for restaurants, caterers, and hotels.",
    images: ["https://trumategroup.com/logo.png"],
  },
};

export default function ProductsPage() {
  return <ProductsView />;
}