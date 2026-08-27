import type { FeaturedDepartmentItem } from "@/components/home/department-grid";
import { HomeView } from "@/components/home/home-view";
import { queryProducts } from "@/lib/catalog-queries";
import { productQuerySchema } from "@/lib/schemas/catalog";
import { getCurrentSeasonalEditorial } from "@/lib/season";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const editorial = getCurrentSeasonalEditorial();

  const [
    seasonalHeroResult,
    seasonalTrendingResult,
    onSaleResult,
    apparelCountResult,
    apparelPreview,
    footwearCountResult,
    footwearPreview,
    sportsCountResult,
    sportsPreview,
    accessoriesCountResult,
    accessoriesPreview,
  ] = await Promise.all([
    queryProducts(
      productQuerySchema.parse({
        season: editorial.seasonQuery,
        type: editorial.heroTypes,
        inStock: true,
        limit: 4,
        sort: "rating-desc",
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        season: editorial.seasonQuery,
        type: editorial.trendingTypes,
        inStock: true,
        limit: 12,
        sort: "featured",
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        season: editorial.seasonQuery,
        type: editorial.trendingTypes,
        onSale: true,
        inStock: true,
        limit: 8,
        sort: "discount-desc",
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        category: "apparel",
        limit: 1,
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        category: "apparel",
        type: "jackets,sweaters,sweatshirts,shirts",
        inStock: true,
        limit: 1,
        sort: "rating-desc",
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        category: "footwear",
        limit: 1,
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        category: "footwear",
        type: "casual-shoes,sports-shoes,formal-shoes",
        inStock: true,
        limit: 1,
        sort: "rating-desc",
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        usage: "sports",
        limit: 1,
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        usage: "sports",
        type: "sports-shoes,track-pants,tshirts,sweatshirts",
        inStock: true,
        limit: 1,
        sort: "rating-desc",
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        category: "accessories",
        limit: 1,
      }),
    ),
    queryProducts(
      productQuerySchema.parse({
        category: "accessories",
        type: "watches,backpacks,handbags,sunglasses",
        inStock: true,
        limit: 1,
        sort: "rating-desc",
      }),
    ),
  ]);

  const heroIds = new Set(seasonalHeroResult.items.map((item) => item.id));
  const trendingProducts = seasonalTrendingResult.items
    .filter((item) => !heroIds.has(item.id))
    .slice(0, 8);

  const departments: FeaturedDepartmentItem[] = [
    {
      indexLabel: "01",
      title: "APPAREL",
      href: "/search?category=apparel",
      count: apparelCountResult.total,
      imageUrl: apparelPreview.items[0]?.imageUrl ?? null,
    },
    {
      indexLabel: "02",
      title: "FOOTWEAR",
      href: "/search?category=footwear",
      count: footwearCountResult.total,
      imageUrl: footwearPreview.items[0]?.imageUrl ?? null,
    },
    {
      indexLabel: "03",
      title: "SPORTSWEAR",
      href: "/search?usage=sports",
      count: sportsCountResult.total,
      imageUrl: sportsPreview.items[0]?.imageUrl ?? null,
    },
    {
      indexLabel: "04",
      title: "ACCESSORIES",
      href: "/search?category=accessories",
      count: accessoriesCountResult.total,
      imageUrl: accessoriesPreview.items[0]?.imageUrl ?? null,
    },
  ];

  const totalProducts =
    apparelCountResult.total +
    footwearCountResult.total +
    accessoriesCountResult.total;

  return (
    <HomeView
      editorial={editorial}
      totalProducts={totalProducts > 0 ? totalProducts : seasonalTrendingResult.total}
      showcaseProducts={seasonalHeroResult.items}
      departments={departments}
      trendingProducts={trendingProducts}
      onSaleProducts={onSaleResult.items}
      brands={seasonalTrendingResult.facets.brands}
    />
  );
}
