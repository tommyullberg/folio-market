import type { Metadata } from "next";
import { ShopCatalogView } from "@/components/catalog/shop-catalog-view";
import { buildShopMetadata, loadShopPageData } from "@/lib/shop-page-loader";

export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{ gender: string; category: string }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { gender, category } = await params;
  return buildShopMetadata({ gender, category });
}

export default async function ShopCategoryPage({ params }: CategoryPageProps) {
  const { gender, category } = await params;
  const payload = await loadShopPageData({ gender, category });
  return <ShopCatalogView {...payload} />;
}
