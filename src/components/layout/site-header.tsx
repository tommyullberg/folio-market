"use client";

import { Heart, Menu, Search, ShoppingCart } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";
import { FolioLogo } from "@/components/layout/folio-logo";
import { HeaderSearchForm } from "@/components/layout/header-search-form";
import { MobileNavDrawer } from "@/components/layout/mobile-nav-drawer";
import {
  DEPARTMENT_NAV_ITEMS,
  isNavItemActive,
} from "@/components/layout/navigation-data";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { NavLink } from "@/components/ui/nav-link";
import { ActionTooltip } from "@/components/ui/tooltip";
import {
  selectCartItemCount,
  selectCartPulseCounter,
  selectWishlistCount,
  useAppDispatch,
  useAppSelector,
} from "@/store/hooks";
import { openCartDrawer } from "@/store/slices/ui-slice";

export interface SiteHeaderProps {
  wishlistCount?: number;
  cartCount?: number;
}

export function SiteHeader({
  wishlistCount: wishlistCountProp,
  cartCount: cartCountProp,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const drawerId = useId();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const dispatch = useAppDispatch();
  const storeWishlistCount = useAppSelector(selectWishlistCount);
  const storeCartCount = useAppSelector(selectCartItemCount);
  const cartPulseCounter = useAppSelector(selectCartPulseCounter);

  const wishlistCount = wishlistCountProp ?? storeWishlistCount;
  const cartCount = cartCountProp ?? storeCartCount;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-chrome-border bg-chrome/95 text-chrome-foreground backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 lg:gap-8">
            <ActionTooltip label="Open menu">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setDrawerOpen(true)}
                data-guide-target="mobile-menu"
                aria-label="Open navigation menu"
                aria-expanded={drawerOpen}
                aria-controls={drawerId}
                className="rounded-full text-chrome-foreground hover:bg-white/10 lg:hidden"
              >
                <Menu className="size-5" aria-hidden="true" />
              </Button>
            </ActionTooltip>

            <FolioLogo surface="chrome" size="default" />

            <nav
              aria-label="Primary navigation"
              data-guide-target="header-nav"
              className="hidden rounded-full p-0.5 lg:block"
            >
              <ul className="flex items-center gap-1">
                {DEPARTMENT_NAV_ITEMS.map((item) => {
                  const active = isNavItemActive(pathname, item);
                  return (
                    <li key={item.href}>
                      <NavLink href={item.href} variant="header" active={active}>
                        {item.label}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          <div className="flex flex-1 items-center justify-end gap-1.5 sm:gap-2">
            <HeaderSearchForm
              surface="chrome"
              data-guide-target="header-search"
              className="hidden w-full max-w-xs md:block xl:max-w-sm"
            />

            <ActionTooltip label="Search catalog">
              <Button
                asChild
                variant="ghost"
                size="icon"
                data-guide-target="mobile-search"
                className="rounded-full text-chrome-foreground hover:bg-white/10 md:hidden"
              >
                <Link href="/search" aria-label="Search catalog">
                  <Search className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </ActionTooltip>

            <ThemeToggle
              variant="icon"
              className="text-chrome-foreground hover:bg-white/10"
            />

            <ActionTooltip label="Saved items">
              <Button
                asChild
                variant="ghost"
                size="icon"
                className="relative hidden rounded-full text-chrome-foreground hover:bg-white/10 sm:inline-flex"
              >
                <Link
                  href="/wishlist"
                  aria-label={
                    wishlistCount > 0
                      ? `Saved items, ${wishlistCount} in wishlist`
                      : "Saved items"
                  }
                  aria-current={pathname === "/wishlist" ? "page" : undefined}
                >
                  <Heart className="size-4" aria-hidden="true" />
                  <AnimatePresence initial={false}>
                    {wishlistCount > 0 ? (
                      <motion.span
                        key="wishlist-badge"
                        initial={{ scale: 0.4, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.4, opacity: 0 }}
                        transition={{
                          type: "spring",
                          stiffness: 500,
                          damping: 26,
                        }}
                        className="absolute -top-0.5 -right-0.5 flex min-w-4 items-center justify-center rounded-full bg-chrome-foreground/90 px-1 font-mono text-[10px] font-bold text-chrome ring-2 ring-chrome"
                      >
                        {wishlistCount > 99 ? "99+" : wishlistCount}
                      </motion.span>
                    ) : null}
                  </AnimatePresence>
                </Link>
              </Button>
            </ActionTooltip>

            <ActionTooltip label="Shopping cart">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => dispatch(openCartDrawer())}
                data-cart-target="true"
                aria-label={
                  cartCount > 0
                    ? `Shopping cart, ${cartCount} items`
                    : "Shopping cart"
                }
                className="relative rounded-full text-chrome-foreground hover:bg-white/10"
              >
                <ShoppingCart className="size-4" aria-hidden="true" />
                <AnimatePresence initial={false}>
                  {cartCount > 0 ? (
                    <motion.span
                      key={`cart-badge-${cartPulseCounter}`}
                      initial={{ scale: 0.65, opacity: 0.8 }}
                      animate={{ scale: [1, 1.32, 1], opacity: 1 }}
                      exit={{ scale: 0.4, opacity: 0 }}
                      transition={{
                        duration: 0.36,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="absolute -top-0.5 -right-0.5 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 font-mono text-[10px] font-semibold text-primary-foreground ring-2 ring-chrome"
                    >
                      {cartCount > 99 ? "99+" : cartCount}
                    </motion.span>
                  ) : null}
                </AnimatePresence>
              </Button>
            </ActionTooltip>
          </div>
        </div>
      </header>

      <MobileNavDrawer
        id={drawerId}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        wishlistCount={wishlistCount}
        cartCount={cartCount}
      />
    </>
  );
}
