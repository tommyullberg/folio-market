import { BrandStrip } from "@/components/home/brand-strip";
import { DepartmentGrid } from "@/components/home/department-grid";
import type { FeaturedDepartmentItem } from "@/components/home/department-grid";
import { HeroSection } from "@/components/home/hero-section";
import { HomeProductStrip } from "@/components/home/home-product-strip";
import type { FacetOption, ProductSummary } from "@/lib/schemas/catalog";
import type { SeasonalEditorialConfig } from "@/lib/season";

export interface HomeViewProps {
  editorial: SeasonalEditorialConfig;
  totalProducts: number;
  showcaseProducts: readonly ProductSummary[];
  departments: readonly FeaturedDepartmentItem[];
  trendingProducts: readonly ProductSummary[];
  onSaleProducts: readonly ProductSummary[];
  brands: readonly FacetOption[];
}

export function HomeView({
  editorial,
  totalProducts,
  showcaseProducts,
  departments,
  trendingProducts,
  onSaleProducts,
  brands,
}: HomeViewProps) {
  return (
    <main className="pb-12">
      <HeroSection
        editorial={editorial}
        totalProducts={totalProducts}
        showcaseProducts={showcaseProducts}
      />
      <DepartmentGrid departments={departments} />
      <HomeProductStrip
        id="trending-now-heading"
        eyebrow="Selected Pieces"
        title="Trending Now"
        viewAllHref="/shop?sort=rating-desc"
        viewAllLabel="Explore trending"
        products={trendingProducts}
      />
      <BrandStrip brands={brands} />
      <HomeProductStrip
        id="seasonal-offers-heading"
        eyebrow="Limited Markdowns"
        title="Seasonal Offers"
        viewAllHref="/search?onSale=true&sort=discount-desc"
        viewAllLabel="Shop all offers"
        products={onSaleProducts}
      />
    </main>
  );
}
