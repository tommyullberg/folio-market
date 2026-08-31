import type { Metadata } from "next";
import { ShopCatalogView } from "@/components/catalog/shop-catalog-view";
import { buildShopMetadata, loadShopPageData } from "@/lib/shop-page-loader";

export const dynamic = "force-dynamic";

interface GenderPageProps {
  params: Promise<{ gender: string }>;
}

export async function generateMetadata({
  params,
}: GenderPageProps): Promise<Metadata> {
  const { gender } = await params;
  return buildShopMetadata({ gender });
}

export default async function ShopGenderPage({ params }: GenderPageProps) {
  const { gender } = await params;
  const payload = await loadShopPageData({ gender });
  return <ShopCatalogView {...payload} />;
}
