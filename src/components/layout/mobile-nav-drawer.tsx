"use client";

import { Heart, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { MouseEvent } from "react";
import { HeaderSearchForm } from "@/components/layout/header-search-form";
import {
  DEPARTMENT_NAV_ITEMS,
  isNavItemActive,
} from "@/components/layout/navigation-data";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export interface MobileNavDrawerProps {
  id: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  wishlistCount?: number;
  cartCount?: number;
}

export function MobileNavDrawer({
  id,
  open,
  onOpenChange,
  wishlistCount = 0,
  cartCount = 0,
}: MobileNavDrawerProps) {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (open) {
      if (!dialog.open) {
        if (typeof dialog.showModal === "function") {
          dialog.showModal();
        } else {
          dialog.setAttribute("open", "");
        }
      }
    } else if (dialog.open) {
      if (typeof dialog.close === "function") {
        dialog.close();
      } else {
        dialog.removeAttribute("open");
      }
    }
  }, [open]);

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>): void {
    if (event.target === dialogRef.current) {
      onOpenChange(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      id={id}
      aria-label="Mobile navigation"
      onClose={() => onOpenChange(false)}
      onClick={handleBackdropClick}
      className="fixed inset-0 m-0 h-svh max-h-none w-full max-w-none bg-transparent p-0 text-foreground backdrop:bg-black/50 backdrop:backdrop-blur-xs open:flex"
    >
      <div className="flex h-full w-[min(20rem,85dvw)] flex-col border-r border-border bg-background shadow-xl">
        <div className="flex items-center justify-between px-5 py-4">
          <Link
            href="/"
            onClick={() => onOpenChange(false)}
            className="font-heading text-lg font-bold tracking-[0.18em] text-foreground uppercase"
          >
            FOLIO
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onOpenChange(false)}
            aria-label="Close menu"
            className="rounded-full"
          >
            <X className="size-5" aria-hidden="true" />
          </Button>
        </div>

        <Separator />

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
          <HeaderSearchForm onSubmitted={() => onOpenChange(false)} />

          <nav aria-label="Mobile departments">
            <p className="mb-2 font-mono text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
              Departments
            </p>
            <ul className="space-y-1">
              {DEPARTMENT_NAV_ITEMS.map((item) => {
                const active = isNavItemActive(pathname, item);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => onOpenChange(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors",
                        active
                          ? "bg-accent font-semibold text-accent-foreground"
                          : "text-foreground hover:bg-surface",
                      )}
                    >
                      <span>{item.label}</span>
                      {active ? (
                        <span
                          className="size-1.5 rounded-full bg-primary"
                          aria-hidden="true"
                        />
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <Separator />

          <nav aria-label="Account and bag">
            <ul className="space-y-1">
              <li>
                <Link
                  href="/wishlist"
                  onClick={() => onOpenChange(false)}
                  aria-current={pathname === "/wishlist" ? "page" : undefined}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-foreground transition-colors hover:bg-surface"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Heart className="size-4 text-muted-foreground" aria-hidden="true" />
                    <span>Saved Items</span>
                  </span>
                  {wishlistCount > 0 ? (
                    <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-xs font-medium text-secondary-foreground">
                      {wishlistCount}
                    </span>
                  ) : null}
                </Link>
              </li>
              <li>
                <Link
                  href="/cart"
                  onClick={() => onOpenChange(false)}
                  aria-current={pathname === "/cart" ? "page" : undefined}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-foreground transition-colors hover:bg-surface"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <ShoppingBag className="size-4 text-muted-foreground" aria-hidden="true" />
                    <span>Shopping Bag</span>
                  </span>
                  {cartCount > 0 ? (
                    <span className="rounded-full bg-primary px-2 py-0.5 font-mono text-xs font-medium text-primary-foreground">
                      {cartCount}
                    </span>
                  ) : null}
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <Separator />

        <div className="flex flex-col gap-2 px-5 py-4">
          <p className="font-mono text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
            Appearance
          </p>
          <ThemeToggle variant="segmented" className="w-full justify-between" />
        </div>
      </div>
    </dialog>
  );
}
