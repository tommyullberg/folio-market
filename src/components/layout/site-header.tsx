"use client";

import { Heart, Menu, Search, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";
import { HeaderSearchForm } from "@/components/layout/header-search-form";
import { MobileNavDrawer } from "@/components/layout/mobile-nav-drawer";
import {
  DEPARTMENT_NAV_ITEMS,
  isNavItemActive,
} from "@/components/layout/navigation-data";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface SiteHeaderProps {
  wishlistCount?: number;
  cartCount?: number;
}

export function SiteHeader({ wishlistCount = 0, cartCount = 0 }: SiteHeaderProps) {
  const pathname = usePathname();
  const drawerId = useId();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 lg:gap-8">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls={drawerId}
              className="rounded-full lg:hidden"
            >
              <Menu className="size-5" aria-hidden="true" />
            </Button>

            <Link
              href="/"
              className="font-heading text-lg font-bold tracking-[0.18em] text-foreground uppercase transition-opacity hover:opacity-80"
            >
              FOLIO
            </Link>

            <nav aria-label="Primary navigation" className="hidden lg:block">
              <ul className="flex items-center gap-1">
                {DEPARTMENT_NAV_ITEMS.map((item) => {
                  const active = isNavItemActive(pathname, item);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative inline-flex items-center rounded-md px-3 py-2 text-sm transition-colors",
                          active
                            ? "font-semibold text-foreground after:absolute after:inset-x-3 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-primary"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          <div className="flex flex-1 items-center justify-end gap-1.5 sm:gap-2">
            <HeaderSearchForm className="hidden w-full max-w-xs md:block xl:max-w-sm" />

            <Button
              asChild
              variant="ghost"
              size="icon"
              className="rounded-full md:hidden"
            >
              <Link href="/search" aria-label="Search catalog">
                <Search className="size-4" aria-hidden="true" />
              </Link>
            </Button>

            <ThemeToggle variant="icon" />

            <Button
              asChild
              variant="ghost"
              size="icon"
              className="relative hidden rounded-full sm:inline-flex"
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
                {wishlistCount > 0 ? (
                  <span className="absolute -top-0.5 -right-0.5 flex min-w-4 items-center justify-center rounded-full bg-secondary px-1 font-mono text-[10px] font-semibold text-secondary-foreground ring-2 ring-background">
                    {wishlistCount > 99 ? "99+" : wishlistCount}
                  </span>
                ) : null}
              </Link>
            </Button>

            <Button
              asChild
              variant="ghost"
              size="icon"
              className="relative rounded-full"
            >
              <Link
                href="/cart"
                aria-label={
                  cartCount > 0
                    ? `Shopping bag, ${cartCount} items`
                    : "Shopping bag"
                }
                aria-current={pathname === "/cart" ? "page" : undefined}
              >
                <ShoppingBag className="size-4" aria-hidden="true" />
                {cartCount > 0 ? (
                  <span className="absolute -top-0.5 -right-0.5 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 font-mono text-[10px] font-semibold text-primary-foreground ring-2 ring-background">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                ) : null}
              </Link>
            </Button>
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
