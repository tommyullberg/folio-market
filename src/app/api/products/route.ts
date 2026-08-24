import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { queryProducts } from "@/lib/catalog-queries";
import { productQuerySchema } from "@/lib/schemas/catalog";

export async function GET(request: NextRequest) {
  try {
    const rawParams: Record<string, string> = {};
    for (const [key, value] of request.nextUrl.searchParams.entries()) {
      rawParams[key] = value;
    }

    const parsed = productQuerySchema.safeParse(rawParams);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid query parameters", issues: parsed.error.issues },
        { status: 400 },
      );
    }

    const response = await queryProducts(parsed.data);
    return NextResponse.json(response, {
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
      },
    });
  } catch (error) {
    console.error("GET /api/products failed:", error);
    return NextResponse.json(
      { error: "Failed to load products" },
      { status: 500 },
    );
  }
}
