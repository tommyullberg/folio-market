import { ArrowRight, Star } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { StudioImageFrame } from "@/components/ui/studio-image-frame";
import { formatPriceCents } from "@/lib/format";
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

      <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {products.map((product) => (
          <Link
            key={product.id}
            href={`/product/${product.id}`}
            className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-primary/45 hover:shadow-xl hover:shadow-black/10 dark:hover:shadow-black/40"
          >
            <StudioImageFrame
              src={product.imageUrl}
              alt={product.title}
              sizes="(max-width: 1024px) 50vw, 25vw"
            >
              <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1.5">
                {product.discountPercent > 0 ? (
                  <Badge variant="default" className="font-mono text-[10px]">
                    -{product.discountPercent}%
                  </Badge>
                ) : product.isNewArrival ? (
                  <Badge variant="secondary" className="font-mono text-[10px]">
                    New
                  </Badge>
                ) : null}
              </div>
            </StudioImageFrame>

            <div className="flex flex-1 flex-col justify-between gap-2 p-3.5">
              <div>
                <p className="font-mono text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                  {product.brand}
                </p>
                <h3 className="mt-1 line-clamp-2 text-sm font-medium text-foreground transition-colors group-hover:text-primary">
                  {product.title}
                </h3>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex items-baseline gap-1.5 font-mono">
                  <span className="text-sm font-semibold text-foreground">
                    {formatPriceCents(product.priceCents)}
                  </span>
                  {product.originalPriceCents ? (
                    <span className="text-xs text-muted-foreground line-through">
                      {formatPriceCents(product.originalPriceCents)}
                    </span>
                  ) : null}
                </div>

                <span className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground">
                  <Star
                    className="size-3.5 fill-amber-500 text-amber-500"
                    aria-hidden="true"
                  />
                  <span>{product.rating.toFixed(1)}</span>
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
