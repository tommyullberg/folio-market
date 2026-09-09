import type { Metadata } from "next";
import { WishlistPageView } from "@/components/wishlist/wishlist-page-view";

export const metadata: Metadata = {
  title: "Saved Items",
  description: "Revisit your saved favorites and move pieces to your shopping bag at Folio Market.",
};

export default function WishlistPage() {
  return <WishlistPageView />;
}
