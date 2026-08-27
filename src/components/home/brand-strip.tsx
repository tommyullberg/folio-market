import { NavLink } from "@/components/ui/nav-link";
import type { FacetOption } from "@/lib/schemas/catalog";

export interface BrandStripProps {
  brands: readonly FacetOption[];
}

export function BrandStrip({ brands }: BrandStripProps) {
  if (brands.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="featured-brands-heading"
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl border border-border bg-card/70 p-6 sm:p-8">
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">
              Labels in Catalog
            </p>
            <h2
              id="featured-brands-heading"
              className="mt-1 font-heading text-xl font-semibold tracking-tight text-foreground"
            >
              Explore by Brand
            </h2>
          </div>
          <p className="font-mono text-xs text-muted-foreground">
            Filter the full archive by label
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {brands.slice(0, 12).map((brand) => (
            <NavLink
              key={brand.value}
              href={`/search?brand=${encodeURIComponent(brand.value)}`}
              variant="pill"
              aria-label={`${brand.label} (${brand.count} items)`}
            >
              <span>{brand.label}</span>
              <span className="font-mono text-[10px] text-muted-foreground">
                {brand.count}
              </span>
            </NavLink>
          ))}
        </div>
      </div>
    </section>
  );
}
