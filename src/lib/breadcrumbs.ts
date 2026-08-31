export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface CatalogBreadcrumbInput {
  gender?: { slug: string; label: string };
  category?: { slug: string; label: string };
  type?: { slug: string; label: string };
  productTitle?: string;
  searchQuery?: string;
}

export function buildCatalogBreadcrumbs(
  input: CatalogBreadcrumbInput,
): BreadcrumbItem[] {
  const items: BreadcrumbItem[] = [{ label: "Home", href: "/" }];

  if (input.searchQuery !== undefined) {
    items.push({ label: "Shop", href: "/shop" });

    if (input.gender) {
      items.push({
        label: input.gender.label,
        href: `/shop/${input.gender.slug}`,
      });
    }
    if (input.gender && input.category) {
      items.push({
        label: input.category.label,
        href: `/shop/${input.gender.slug}/${input.category.slug}`,
      });
    }
    if (input.gender && input.category && input.type) {
      items.push({
        label: input.type.label,
        href: `/shop/${input.gender.slug}/${input.category.slug}/${input.type.slug}`,
      });
    }

    items.push({
      label: input.searchQuery ? `Search: "${input.searchQuery}"` : "Search",
    });
    return items;
  }

  if (!input.gender) {
    items.push({ label: "Shop" });
    return items;
  }

  items.push({ label: "Shop", href: "/shop" });

  if (!input.category) {
    items.push({ label: input.gender.label });
    return items;
  }

  items.push({
    label: input.gender.label,
    href: `/shop/${input.gender.slug}`,
  });

  if (!input.type) {
    items.push({ label: input.category.label });
    return items;
  }

  items.push({
    label: input.category.label,
    href: `/shop/${input.gender.slug}/${input.category.slug}`,
  });

  if (!input.productTitle) {
    items.push({ label: input.type.label });
    return items;
  }

  items.push({
    label: input.type.label,
    href: `/shop/${input.gender.slug}/${input.category.slug}/${input.type.slug}`,
  });
  items.push({ label: input.productTitle });

  return items;
}
