import type { Metadata } from "next";
import { ShopCatalogView } from "@/components/catalog/shop-catalog-view";
import { buildShopMetadata, loadShopPageData } from "@/lib/shop-page-loader";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildShopMetadata({});
}

export default async function ShopPage() {
  const payload = await loadShopPageData({});
  return <ShopCatalogView {...payload} />;
}
