"use client";

import { Heart, Home, Search, ShoppingCart, Store } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import {
  selectCartItemCount,
  selectWishlistCount,
  useAppSelector,
} from "@/store/hooks";
import { cn } from "@/lib/utils";

interface MobileTabItem {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  match: (pathname: string) => boolean;
}

const MOBILE_TABS: readonly MobileTabItem[] = [
  {
    label: "Home",
    href: "/",
    icon: Home,
    match: (pathname) => pathname === "/",
  },
  {
    label: "Shop",
    href: "/shop",
    icon: Store,
    match: (pathname) => pathname === "/shop" || pathname.startsWith("/shop/"),
  },
  {
    label: "Search",
    href: "/search",
    icon: Search,
    match: (pathname) => pathname === "/search",
  },
  {
    label: "Wishlist",
    href: "/wishlist",
    icon: Heart,
    match: (pathname) => pathname === "/wishlist",
  },
  {
    label: "Cart",
    href: "/cart",
    icon: ShoppingCart,
    match: (pathname) => pathname === "/cart" || pathname === "/checkout",
  },
];

export interface MobileBottomNavProps {
  wishlistCount?: number;
  cartCount?: number;
}

export function MobileBottomNav({
  wishlistCount: wishlistCountProp,
  cartCount: cartCountProp,
}: MobileBottomNavProps) {
  const pathname = usePathname();
  const storeWishlistCount = useAppSelector(selectWishlistCount);
  const storeCartCount = useAppSelector(selectCartItemCount);
  const wishlistCount = wishlistCountProp ?? storeWishlistCount;
  const cartCount = cartCountProp ?? storeCartCount;

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="grid grid-cols-5">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = tab.match(pathname);
          const badgeCount =
            tab.href === "/cart"
              ? cartCount
              : tab.href === "/wishlist"
                ? wishlistCount
                : 0;

          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                data-cart-target={tab.href === "/cart" ? "true" : undefined}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] transition-colors",
                  active
                    ? "font-semibold text-primary before:absolute before:inset-x-4 before:top-0 before:h-0.5 before:rounded-b-full before:bg-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="relative">
                  <Icon className="size-4" aria-hidden="true" />
                  {badgeCount > 0 ? (
                    <span
                      className={cn(
                        "absolute -top-1.5 -right-2.5 flex min-w-4 items-center justify-center rounded-full px-1 font-mono text-[9px] font-semibold",
                        tab.href === "/cart"
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground",
                      )}
                    >
                      {badgeCount > 99 ? "99+" : badgeCount}
                    </span>
                  ) : null}
                </span>
                <span>{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
