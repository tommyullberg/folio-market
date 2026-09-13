import type { Metadata } from "next";
import { ConnectedWishlistPage } from "@/components/wishlist/connected-wishlist-page";

export const metadata: Metadata = {
  title: "Saved Items",
  description: "Revisit your saved favorites and move pieces to your shopping cart at Folio Market.",
};

export default function WishlistPage() {
  return <ConnectedWishlistPage />;
}
