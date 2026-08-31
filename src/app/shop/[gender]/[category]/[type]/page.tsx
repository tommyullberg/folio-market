import type { Metadata } from "next";
import { ShopCatalogView } from "@/components/catalog/shop-catalog-view";
import { buildShopMetadata, loadShopPageData } from "@/lib/shop-page-loader";

export const dynamic = "force-dynamic";

interface TypePageProps {
  params: Promise<{ gender: string; category: string; type: string }>;
}

export async function generateMetadata({
  params,
}: TypePageProps): Promise<Metadata> {
  const { gender, category, type } = await params;
  return buildShopMetadata({ gender, category, type });
}

export default async function ShopTypePage({ params }: TypePageProps) {
  const { gender, category, type } = await params;
  const payload = await loadShopPageData({ gender, category, type });
  return <ShopCatalogView {...payload} />;
}
