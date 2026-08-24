import { NextResponse } from "next/server";
import { getTaxonomy } from "@/lib/catalog-queries";

export async function GET() {
  try {
    const taxonomy = await getTaxonomy();
    return NextResponse.json(taxonomy, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    console.error("GET /api/taxonomy failed:", error);
    return NextResponse.json(
      { error: "Failed to load catalog taxonomy" },
      { status: 500 },
    );
  }
}
