import { NextResponse } from "next/server";
import { getHealthStatus } from "@/lib/catalog-queries";

export async function GET() {
  try {
    const health = await getHealthStatus();
    return NextResponse.json(health, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("GET /api/health failed:", error);
    return NextResponse.json(
      {
        status: "error",
        database: "disconnected",
        productCount: 0,
        timestamp: new Date().toISOString(),
      },
      { status: 503 },
    );
  }
}
