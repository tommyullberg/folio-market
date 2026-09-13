import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CartPageView } from "@/components/cart/cart-page-view";
import { ShoppingBagDrawer } from "@/components/cart/shopping-bag-drawer";
import { WishlistPageView } from "@/components/wishlist/wishlist-page-view";
import { TooltipProvider } from "@/components/ui/tooltip";
import { calculateCartTotals } from "@/lib/cart-pricing";
import type { CartItem, WishlistItem } from "@/lib/cart-pricing";

const sampleCartItem: CartItem = {
  productId: 15970,
  slug: "nordic-shell-15970",
  title: "Nordic 3L Technical Shell Jacket",
  brand: "Folio",
  imageUrl: "https://assets.myntassets.com/v1/images/style/properties/demo.jpg",
  size: "M",
  color: "Olive",
  unitPriceCents: 12000,
  quantity: 1,
  stockCount: 5,
};

const sampleWishlistItem: WishlistItem = {
  productId: 15970,
  slug: "nordic-shell-15970",
  title: "Nordic 3L Technical Shell Jacket",
  brand: "Folio",
  imageUrl: "https://assets.myntassets.com/v1/images/style/properties/demo.jpg",
  priceCents: 12000,
  originalPriceCents: 15000,
  discountPercent: 20,
  rating: 4.9,
  stockCount: 5,
  defaultSize: "M",
  color: "Olive",
};

describe("cart pricing and layouts", () => {
  it("calculates free-shipping threshold and promo discounts accurately", () => {
    const belowThreshold = calculateCartTotals([sampleCartItem], null);
    expect(belowThreshold.unlockedFreeShipping).toBe(false);
    expect(belowThreshold.remainingForFreeShippingCents).toBe(3000);
    expect(belowThreshold.shippingCents).toBe(1200);
    expect(belowThreshold.totalCents).toBe(13200);

    const unlockedWithPromo = calculateCartTotals(
      [{ ...sampleCartItem, quantity: 2 }],
      "FOLIO10",
    );
    expect(unlockedWithPromo.subtotalCents).toBe(24000);
    expect(unlockedWithPromo.discountCents).toBe(2400);
    expect(unlockedWithPromo.unlockedFreeShipping).toBe(true);
    expect(unlockedWithPromo.shippingCents).toBe(0);
    expect(unlockedWithPromo.totalCents).toBe(21600);
  });

  it("renders ShoppingBagDrawer with quantity controls and promo code submission", async () => {
    const user = userEvent.setup();
    const onUpdateQuantity = vi.fn();
    const onApplyPromo = vi.fn();

    render(
      <TooltipProvider>
        <ShoppingBagDrawer
          open
          onOpenChange={vi.fn()}
          items={[sampleCartItem]}
          promoCode={null}
          onUpdateQuantity={onUpdateQuantity}
          onRemoveItem={vi.fn()}
          onApplyPromo={onApplyPromo}
          onClearPromo={vi.fn()}
        />
      </TooltipProvider>,
    );

    expect(screen.getByText("Shopping Cart (1)")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", {
        name: /increase quantity for nordic 3l technical shell jacket/i,
      }),
    );
    expect(onUpdateQuantity).toHaveBeenCalledWith(15970, "M", 2);

    await user.click(screen.getByRole("button", { name: "+ Add Promo Code" }));
    await user.type(screen.getByRole("textbox", { name: "Promo code" }), "WINTER15");
    await user.click(screen.getByRole("button", { name: "Apply" }));
    expect(onApplyPromo).toHaveBeenCalledWith("WINTER15");
  });

  it("renders empty CartPageView and interactive WishlistPageView", async () => {
    const user = userEvent.setup();
    const onMoveToBag = vi.fn();

    render(
      <TooltipProvider>
        <CartPageView items={[]} />
        <WishlistPageView
          items={[sampleWishlistItem]}
          onMoveToBag={onMoveToBag}
          onRemoveItem={vi.fn()}
        />
      </TooltipProvider>,
    );

    expect(
      screen.getByRole("heading", { name: /your shopping cart is currently empty/i }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Move to Cart" }));
    expect(onMoveToBag).toHaveBeenCalledWith(sampleWishlistItem);
  });
});
