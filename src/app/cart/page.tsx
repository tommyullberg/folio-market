import type { Metadata } from "next";
import { CartPageView } from "@/components/cart/cart-page-view";

export const metadata: Metadata = {
  title: "Shopping Bag",
  description: "Review your selected items, apply promo codes, and proceed to checkout at Folio Market.",
};

export default function CartPage() {
  return <CartPageView />;
}
