import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ProductGrid } from "@/components/catalog/product-grid";
import type { ProductSummary } from "@/lib/schemas/catalog";

export interface HomeProductStripProps {
  id: string;
  eyebrow: string;
  title: string;
  viewAllHref: string;
  viewAllLabel: string;
  products: readonly ProductSummary[];
}

export function HomeProductStrip({
  id,
  eyebrow,
  title,
  viewAllHref,
  viewAllLabel,
  products,
}: HomeProductStripProps) {
  return (
    <section
      aria-labelledby={id}
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">
            {eyebrow}
          </p>
          <h2
            id={id}
            className="mt-1 font-heading text-2xl font-semibold tracking-tight text-foreground"
          >
            {title}
          </h2>
        </div>
        <Link
          href={viewAllHref}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <span>{viewAllLabel}</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <ProductGrid
        products={products}
        view="grid"
        columnsClassName="grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4"
      />
    </section>
  );
}
