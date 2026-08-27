import type { VariantProps } from "class-variance-authority";
import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { navLinkVariants } from "@/components/ui/nav-link-variants";
import { cn } from "@/lib/utils";

export interface NavLinkProps
  extends Omit<ComponentPropsWithoutRef<typeof Link>, "className">,
    VariantProps<typeof navLinkVariants> {
  className?: string;
}

export function NavLink({
  className,
  variant,
  active = false,
  children,
  ...props
}: NavLinkProps) {
  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={cn(navLinkVariants({ variant, active }), className)}
      {...props}
    >
      {children}
      {variant === "header" && active ? (
        <span
          className="size-1.5 rounded-full bg-primary"
          aria-hidden="true"
        />
      ) : null}
    </Link>
  );
}
