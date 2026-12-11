import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { SeasonBadgeSwitcher } from "@/components/home/season-badge-switcher";
import { StaggerGroup, StaggerItem } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { StudioImageFrame } from "@/components/ui/studio-image-frame";
import { formatPriceCents } from "@/lib/format";
import type { ProductSummary } from "@/lib/schemas/catalog";
import type { SeasonalEditorialConfig } from "@/lib/season";

export interface HeroSectionProps {
  editorial: SeasonalEditorialConfig;
  totalProducts: number;
  showcaseProducts: readonly ProductSummary[];
}

export function HeroSection({
  editorial,
  totalProducts,
  showcaseProducts,
}: HeroSectionProps) {
  const heroItems = showcaseProducts.slice(0, 4);

  return (
    <section className="mx-auto max-w-7xl px-4 pt-8 pb-12 sm:px-6 lg:px-8 lg:pt-12 lg:pb-16">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <StaggerGroup className="space-y-6 lg:col-span-6" staggerDelay={0.08}>
          <StaggerItem>
            <SeasonBadgeSwitcher
              season={editorial.season}
              eyebrow={editorial.eyebrow}
            />
          </StaggerItem>

          <StaggerItem>
            <h1 className="font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
              {editorial.headline}
            </h1>
          </StaggerItem>

          <StaggerItem>
            <p className="max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
              {editorial.description}
            </p>
          </StaggerItem>

          <StaggerItem>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button asChild size="lg" className="rounded-full px-6">
                <Link href={editorial.ctaHref}>
                  <span>{editorial.ctaLabel}</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="rainbow-border-hover rounded-full px-6"
              >
                <Link href="/shop">Browse Full Catalog</Link>
              </Button>
            </div>
          </StaggerItem>

          <StaggerItem>
            <dl className="grid grid-cols-3 gap-4 border-t border-border pt-6">
              <div>
                <dt className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
                  Catalog
                </dt>
                <dd className="mt-1 font-heading text-lg font-semibold text-foreground">
                  {totalProducts.toLocaleString("en-US")}+
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
                  Shipping
                </dt>
                <dd className="mt-1 font-heading text-lg font-semibold text-foreground">
                  Free $150+
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
                  Curation
                </dt>
                <dd className="mt-1 font-heading text-lg font-semibold text-foreground">
                  5 Categories
                </dd>
              </div>
            </dl>
          </StaggerItem>
        </StaggerGroup>

        <StaggerGroup
          className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-6"
          staggerDelay={0.07}
        >
          {heroItems.map((product, index) => (
            <StaggerItem key={product.id}>
              <Link
                href={`/product/${product.id}`}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-primary/45 hover:shadow-xl hover:shadow-black/10 dark:hover:shadow-black/40"
              >
                <StudioImageFrame
                  src={product.imageUrl}
                  alt={product.title}
                  priority={index < 2}
                  sizes="(max-width: 1024px) 50vw, 25vw"
                />
                <div className="flex items-center justify-between gap-2 px-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                      {product.brand}
                    </p>
                    <p className="truncate text-xs font-medium text-foreground transition-colors group-hover:text-primary">
                      {product.title}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-semibold text-foreground">
                    {formatPriceCents(product.priceCents)}
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
