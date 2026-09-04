import type { Metadata } from "next";
import { SearchCatalogView } from "@/components/search/search-catalog-view";
import { buildProductsQueryString } from "@/lib/api-client";
import { getTaxonomy, queryProducts } from "@/lib/catalog-queries";
import { productQuerySchema } from "@/lib/schemas/catalog";

export const dynamic = "force-dynamic";

interface SearchPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function flattenSearchParams(
  raw: Record<string, string | string[] | undefined>,
): Record<string, string> {
  const flat: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === "string") {
      flat[key] = value;
    } else if (Array.isArray(value) && value.length > 0) {
      flat[key] = value.join(",");
    }
  }
  return flat;
}

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const resolved = await searchParams;
  const flat = flattenSearchParams(resolved);
  const query = flat.q?.trim();

  return {
    title: query ? `Search: ${query}` : "Search Catalog",
    description: query
      ? `Search results for "${query}" across Folio Market's curated fashion catalog.`
      : "Search and filter over 2,840 curated apparel, footwear, sports gear, and accessory essentials.",
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const resolved = await searchParams;
  const parsed = productQuerySchema.parse(flattenSearchParams(resolved));

  const [initialData, taxonomy] = await Promise.all([
    queryProducts(parsed),
    getTaxonomy(),
  ]);

  const initialQueryString = buildProductsQueryString(parsed);

  return (
    <SearchCatalogView
      initialData={initialData}
      initialQueryString={initialQueryString}
      taxonomy={taxonomy}
    />
  );
}
