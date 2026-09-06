import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailView } from "@/components/product/product-detail-view";
import { getProductById } from "@/lib/catalog-queries";
import { formatPriceCents, parsePositiveInt } from "@/lib/format";
import { buildMyntraImageUrl } from "@/lib/image-url";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id: rawId } = await params;
  const id = parsePositiveInt(rawId, -1);

  if (id <= 0) {
    return { title: "Product Not Found" };
  }

  const product = await getProductById(id);
  if (!product) {
    return { title: "Product Not Found" };
  }

  const description = `${product.brand} ${product.title} — ${formatPriceCents(product.priceCents)}. ${product.description}`;

  return {
    title: product.title,
    description,
    openGraph: {
      title: `${product.title} | Folio Market`,
      description,
      images: [
        {
          url: buildMyntraImageUrl(product.imageUrl, "detail"),
          width: 900,
          height: 1200,
          alt: product.title,
        },
      ],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { id: rawId } = await params;
  const id = parsePositiveInt(rawId, -1);

  if (id <= 0) {
    notFound();
  }

  const product = await getProductById(id);
  if (!product) {
    notFound();
  }

  return <ProductDetailView product={product} />;
}
