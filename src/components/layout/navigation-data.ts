export interface NavLinkItem {
  label: string;
  href: string;
  matchPrefix?: string;
}

export interface FooterSection {
  title: string;
  links: readonly NavLinkItem[];
}

export const DEPARTMENT_NAV_ITEMS: readonly NavLinkItem[] = [
  { label: "Men", href: "/shop/men", matchPrefix: "/shop/men" },
  { label: "Women", href: "/shop/women", matchPrefix: "/shop/women" },
  { label: "Footwear", href: "/search?category=footwear" },
  { label: "Sports", href: "/search?usage=sports" },
  { label: "Accessories", href: "/search?category=accessories" },
  { label: "Shop All", href: "/shop", matchPrefix: "/shop" },
];

export const FOOTER_SECTIONS: readonly FooterSection[] = [
  {
    title: "Departments",
    links: [
      { label: "Men", href: "/shop/men" },
      { label: "Women", href: "/shop/women" },
      { label: "Unisex", href: "/shop/unisex" },
      { label: "Shop All", href: "/shop" },
    ],
  },
  {
    title: "Categories",
    links: [
      { label: "Footwear", href: "/search?category=footwear" },
      { label: "Apparel", href: "/search?category=apparel" },
      { label: "Accessories", href: "/search?category=accessories" },
      { label: "Sports Gear", href: "/search?usage=sports" },
    ],
  },
  {
    title: "Storefront",
    links: [
      { label: "Search Catalog", href: "/search" },
      { label: "Saved Items", href: "/wishlist" },
      { label: "Shopping Cart", href: "/cart" },
      { label: "Checkout", href: "/checkout" },
    ],
  },
];

export function isNavItemActive(pathname: string, item: NavLinkItem): boolean {
  if (item.href === "/") {
    return pathname === "/";
  }

  if (item.href === "/shop") {
    return pathname === "/shop";
  }

  if (item.matchPrefix) {
    return pathname === item.matchPrefix || pathname.startsWith(`${item.matchPrefix}/`);
  }

  return pathname === item.href;
}
