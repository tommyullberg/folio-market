"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import type { CartItem, WishlistItem } from "@/lib/cart-pricing";
import type { ProductSummary } from "@/lib/schemas/catalog";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  addToCart,
  applyPromoCode,
  clearCart,
  clearPromoCode,
  removeFromCart,
  updateCartQuantity,
} from "@/store/slices/cart-slice";
import {
  openCartDrawer,
  setCartDrawerOpen,
  triggerCartPulse,
} from "@/store/slices/ui-slice";
import {
  clearWishlist,
  removeFromWishlist,
  toggleWishlistItem,
} from "@/store/slices/wishlist-slice";

export function productToWishlistItem(product: ProductSummary): WishlistItem {
  return {
    productId: product.id,
    slug: product.slug,
    title: product.title,
    brand: product.brand,
    imageUrl: product.imageUrl,
    priceCents: product.priceCents,
    originalPriceCents: product.originalPriceCents,
    discountPercent: product.discountPercent,
    rating: product.rating,
    stockCount: product.stockCount,
    defaultSize: product.sizes[0] ?? "OS",
    color: product.baseColour,
  };
}

export function productToCartItem(
  product: ProductSummary,
  size?: string,
  quantity: number = 1,
): CartItem {
  return {
    productId: product.id,
    slug: product.slug,
    title: product.title,
    brand: product.brand,
    imageUrl: product.imageUrl,
    size: size ?? product.sizes[0] ?? "OS",
    color: product.baseColour,
    unitPriceCents: product.priceCents,
    quantity,
    stockCount: product.stockCount,
  };
}

export function useShopActions() {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((state) => state.cart.items);
  const wishlistItems = useAppSelector((state) => state.wishlist.items);

  const addProductToCart = useCallback(
    (product: ProductSummary, size?: string, quantity: number = 1) => {
      if (product.stockCount <= 0) {
        toast.error("This item is currently out of stock");
        return;
      }

      const currentProductQty = cartItems
        .filter((item) => item.productId === product.id)
        .reduce((sum, item) => sum + item.quantity, 0);

      if (currentProductQty >= product.stockCount) {
        toast.warning(
          `Maximum available stock (${product.stockCount}) is already in your cart`,
          {
            action: {
              label: "View cart",
              onClick: () => dispatch(openCartDrawer()),
            },
          },
        );
        return;
      }

      const remaining = product.stockCount - currentProductQty;
      const addedQty = Math.min(quantity, remaining);
      const cartItem = productToCartItem(product, size, addedQty);
      dispatch(addToCart(cartItem));
      dispatch(triggerCartPulse());

      if (addedQty < quantity) {
        toast.warning(
          `Added ${addedQty} of ${product.title} — stock limit (${product.stockCount}) reached`,
          {
            action: {
              label: "View cart",
              onClick: () => dispatch(openCartDrawer()),
            },
          },
        );
        return;
      }

      toast.success(`Added ${product.title} (${cartItem.size}) to cart`, {
        action: {
          label: "View cart",
          onClick: () => dispatch(openCartDrawer()),
        },
      });
    },
    [cartItems, dispatch],
  );

  const updateItemQuantity = useCallback(
    (productId: number, size: string, quantity: number) => {
      const existing = cartItems.find(
        (item) => item.productId === productId && item.size === size,
      );

      if (quantity <= 0 && existing) {
        dispatch(removeFromCart({ productId, size }));
        toast(`Removed ${existing.title} from cart`, {
          action: {
            label: "Undo",
            onClick: () => dispatch(addToCart(existing)),
          },
        });
        return;
      }

      if (existing) {
        const otherSizesQty = cartItems
          .filter(
            (item) => item.productId === productId && item.size !== size,
          )
          .reduce((sum, item) => sum + item.quantity, 0);
        const maxForLine = Math.max(0, existing.stockCount - otherSizesQty);

        if (quantity > maxForLine) {
          toast.warning(
            `Only ${existing.stockCount} available in stock for ${existing.title}`,
          );
        }
      }

      dispatch(updateCartQuantity({ productId, size, quantity }));
    },
    [cartItems, dispatch],
  );

  const removeItemFromCart = useCallback(
    (productId: number, size: string) => {
      const existing = cartItems.find(
        (item) => item.productId === productId && item.size === size,
      );
      dispatch(removeFromCart({ productId, size }));

      if (existing) {
        toast(`Removed ${existing.title} from cart`, {
          action: {
            label: "Undo",
            onClick: () => dispatch(addToCart(existing)),
          },
        });
      }
    },
    [cartItems, dispatch],
  );

  const toggleProductWishlist = useCallback(
    (product: ProductSummary) => {
      const alreadySaved = wishlistItems.some(
        (item) => item.productId === product.id,
      );
      dispatch(toggleWishlistItem(productToWishlistItem(product)));

      if (alreadySaved) {
        toast(`Removed ${product.title} from saved items`);
      } else {
        toast.success(`Saved ${product.title} to wishlist`);
      }
    },
    [dispatch, wishlistItems],
  );

  const removeWishlistEntry = useCallback(
    (productId: number) => {
      const existing = wishlistItems.find((item) => item.productId === productId);
      dispatch(removeFromWishlist(productId));

      if (existing) {
        toast(`Removed ${existing.title} from saved items`, {
          action: {
            label: "Undo",
            onClick: () => dispatch(toggleWishlistItem(existing)),
          },
        });
      }
    },
    [dispatch, wishlistItems],
  );

  const moveWishlistToBag = useCallback(
    (item: WishlistItem) => {
      if (item.stockCount <= 0) {
        toast.error("This item is currently out of stock");
        return;
      }

      const currentProductQty = cartItems
        .filter((entry) => entry.productId === item.productId)
        .reduce((sum, entry) => sum + entry.quantity, 0);

      if (currentProductQty >= item.stockCount) {
        toast.warning(
          `Maximum available stock (${item.stockCount}) is already in your cart`,
          {
            action: {
              label: "View cart",
              onClick: () => dispatch(openCartDrawer()),
            },
          },
        );
        return;
      }

      dispatch(
        addToCart({
          productId: item.productId,
          slug: item.slug,
          title: item.title,
          brand: item.brand,
          imageUrl: item.imageUrl,
          size: item.defaultSize,
          color: item.color,
          unitPriceCents: item.priceCents,
          quantity: 1,
          stockCount: item.stockCount,
        }),
      );
      dispatch(removeFromWishlist(item.productId));
      dispatch(triggerCartPulse());

      toast.success(`Moved ${item.title} to shopping cart`, {
        action: {
          label: "View cart",
          onClick: () => dispatch(openCartDrawer()),
        },
      });
    },
    [cartItems, dispatch],
  );

  const applyPromo = useCallback(
    (code: string) => {
      dispatch(applyPromoCode(code));
      toast.success(`Promo code ${code} applied`);
    },
    [dispatch],
  );

  const clearPromo = useCallback(() => {
    dispatch(clearPromoCode());
    toast("Promo code removed");
  }, [dispatch]);

  const emptyCart = useCallback(() => {
    dispatch(clearCart());
    toast("Shopping cart cleared");
  }, [dispatch]);

  const emptyWishlist = useCallback(() => {
    dispatch(clearWishlist());
    toast("Saved items cleared");
  }, [dispatch]);

  const setDrawerOpen = useCallback(
    (open: boolean) => {
      dispatch(setCartDrawerOpen(open));
    },
    [dispatch],
  );

  return {
    addProductToCart,
    updateItemQuantity,
    removeItemFromCart,
    toggleProductWishlist,
    removeWishlistEntry,
    moveWishlistToBag,
    applyPromo,
    clearPromo,
    emptyCart,
    emptyWishlist,
    setDrawerOpen,
  };
}
