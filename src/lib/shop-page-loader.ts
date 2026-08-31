import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type {
  ShopCatalogScope,
  TaxonomySubLink,
} from "@/components/catalog/shop-catalog-view";
import { buildCatalogBreadcrumbs } from "@/lib/breadcrumbs";
import type { BreadcrumbItem } from "@/lib/breadcrumbs";
import { getTaxonomy, queryProducts } from "@/lib/catalog-queries";
import { productQuerySchema } from "@/lib/schemas/catalog";
import type { ProductsResponse } from "@/lib/schemas/catalog";

export interface ShopPagePayload {
  title: string;
  eyebrow: string;
  description: string;
  breadcrumbs: BreadcrumbItem[];
  subLinks: TaxonomySubLink[];
  scope: ShopCatalogScope;
  initialData: ProductsResponse;
}

export async function loadShopPageData(
  scope: ShopCatalogScope,
): Promise<ShopPagePayload> {
  const taxonomy = await getTaxonomy();

  const departmentNode = scope.gender
    ? taxonomy.departments.find((dept) => dept.slug === scope.gender)
    : undefined;

  if (scope.gender && !departmentNode) {
    notFound();
  }

  const categoryNode =
    scope.category && departmentNode
      ? departmentNode.categories.find((cat) => cat.slug === scope.category)
      : undefined;

  if (scope.category && !categoryNode) {
    notFound();
  }

  const typeNode =
    scope.type && categoryNode
      ? categoryNode.types.find((type) => type.slug === scope.type)
      : undefined;

  if (scope.type && !typeNode) {
    notFound();
  }

  const initialData = await queryProducts(
    productQuerySchema.parse({
      gender: scope.gender,
      category: scope.category,
      type: scope.type,
      sort: "featured",
      page: 1,
      limit: 24,
    }),
  );

  let title = "All Products";
  let eyebrow = "Full Archive";
  let description = `Explore ${initialData.total.toLocaleString("en-US")} curated essentials across Men, Women, and Unisex departments.`;
  let subLinks: TaxonomySubLink[] = taxonomy.departments.map((dept) => ({
    label: dept.label,
    href: `/shop/${dept.slug}`,
    count: dept.count,
  }));

  if (departmentNode && !categoryNode) {
    title = `${departmentNode.label}'s Collection`;
    eyebrow = `Department / ${departmentNode.label}`;
    description = `Curated ${departmentNode.label.toLowerCase()} apparel, footwear, and accessories (${departmentNode.count.toLocaleString("en-US")} items).`;
    subLinks = departmentNode.categories.map((cat) => ({
      label: cat.label,
      href: `/shop/${departmentNode.slug}/${cat.slug}`,
      count: cat.count,
    }));
  } else if (departmentNode && categoryNode && !typeNode) {
    title = `${departmentNode.label}'s ${categoryNode.label}`;
    eyebrow = `${departmentNode.label} / ${categoryNode.label}`;
    description = `Browse ${categoryNode.count.toLocaleString("en-US")} curated ${categoryNode.label.toLowerCase()} styles for ${departmentNode.label.toLowerCase()}.`;
    subLinks = categoryNode.types.slice(0, 14).map((type) => ({
      label: type.label,
      href: `/shop/${departmentNode.slug}/${categoryNode.slug}/${type.slug}`,
      count: type.count,
    }));
  } else if (departmentNode && categoryNode && typeNode) {
    title = `${departmentNode.label}'s ${typeNode.label}`;
    eyebrow = `${departmentNode.label} / ${categoryNode.label} / ${typeNode.label}`;
    description = `Showing ${typeNode.count.toLocaleString("en-US")} ${typeNode.label.toLowerCase()} pieces in ${departmentNode.label.toLowerCase()} ${categoryNode.label.toLowerCase()}.`;
    subLinks = categoryNode.types.slice(0, 14).map((type) => ({
      label: type.label,
      href: `/shop/${departmentNode.slug}/${categoryNode.slug}/${type.slug}`,
      count: type.count,
      active: type.slug === typeNode.slug,
    }));
  }

  const breadcrumbs = buildCatalogBreadcrumbs({
    gender: departmentNode
      ? { slug: departmentNode.slug, label: departmentNode.label }
      : undefined,
    category: categoryNode
      ? { slug: categoryNode.slug, label: categoryNode.label }
      : undefined,
    type: typeNode ? { slug: typeNode.slug, label: typeNode.label } : undefined,
  });

  return {
    title,
    eyebrow,
    description,
    breadcrumbs,
    subLinks,
    scope,
    initialData,
  };
}

export async function buildShopMetadata(
  scope: ShopCatalogScope,
): Promise<Metadata> {
  const taxonomy = await getTaxonomy();
  const departmentNode = scope.gender
    ? taxonomy.departments.find((dept) => dept.slug === scope.gender)
    : undefined;
  const categoryNode =
    scope.category && departmentNode
      ? departmentNode.categories.find((cat) => cat.slug === scope.category)
      : undefined;
  const typeNode =
    scope.type && categoryNode
      ? categoryNode.types.find((type) => type.slug === scope.type)
      : undefined;

  if (departmentNode && categoryNode && typeNode) {
    return {
      title: `${departmentNode.label}'s ${typeNode.label}`,
      description: `Shop ${typeNode.count} curated ${typeNode.label.toLowerCase()} in ${departmentNode.label}'s ${categoryNode.label} at Folio Market.`,
    };
  }

  if (departmentNode && categoryNode) {
    return {
      title: `${departmentNode.label}'s ${categoryNode.label}`,
      description: `Shop ${categoryNode.count} curated ${categoryNode.label.toLowerCase()} for ${departmentNode.label.toLowerCase()} at Folio Market.`,
    };
  }

  if (departmentNode) {
    return {
      title: `${departmentNode.label}'s Collection`,
      description: `Shop ${departmentNode.count} curated ${departmentNode.label.toLowerCase()} apparel, footwear, and accessories at Folio Market.`,
    };
  }

  return {
    title: "Shop All Products",
    description: `Browse ${taxonomy.totalProducts.toLocaleString("en-US")} curated fashion essentials at Folio Market.`,
  };
}
