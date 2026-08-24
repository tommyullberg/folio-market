import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getProductById } from "@/lib/catalog-queries";
import { parsePositiveInt } from "@/lib/format";

interface ProductRouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(
  _request: NextRequest,
  context: ProductRouteContext,
) {
  try {
    const { id: rawId } = await context.params;
    const id = parsePositiveInt(rawId, -1);

    if (id <= 0) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 },
      );
    }

    const product = await getProductById(id);
    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(product, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (error) {
    console.error("GET /api/products/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to load product" },
      { status: 500 },
    );
  }
}
