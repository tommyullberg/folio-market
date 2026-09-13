import type { Metadata } from "next";
import { ConnectedCartPage } from "@/components/cart/connected-cart-page";

export const metadata: Metadata = {
  title: "Shopping Cart",
  description: "Review your selected items, apply promo codes, and proceed to checkout at Folio Market.",
};

export default function CartPage() {
  return <ConnectedCartPage />;
}
