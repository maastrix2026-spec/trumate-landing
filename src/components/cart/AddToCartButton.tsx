"use client";

import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/CartProvider";
import { openCartDrawer } from "@/components/cart/CartDrawer";

type AddToCartButtonProps = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image?: string;
  quantity?: number;
  className?: string;
};

export default function AddToCartButton({
  productId,
  slug,
  name,
  price,
  image,
  quantity = 1,
  className = "",
}: AddToCartButtonProps) {
  const { addItem } = useCart();

  const handleAdd = () => {
    addItem({ productId, slug, name, price, image }, quantity);
    toast.success(`${name} added to cart`, {
      action: {
        label: "View Cart",
        onClick: () => openCartDrawer(),
      },
    });
  };

  return (
    <button
      type="button"
      onClick={handleAdd}
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-[#1C3516] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#244620] cursor-pointer ${className}`}
    >
      <ShoppingBag className="size-4" />
      Add to Cart
    </button>
  );
}