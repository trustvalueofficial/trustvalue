import { NextRequest, NextResponse } from "next/server";
import { API_CONFIG } from "@/config";

export async function GET(req: NextRequest) {
  const slug = (req.nextUrl.searchParams.get("slug") || "").trim().toLowerCase();
  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return NextResponse.json(
      { success: false, message: "Valid entity slug is required" },
      { status: 400 }
    );
  }

  try {
    const res = await fetch(API_CONFIG.backend.endpoints.trustScoreBySlug(slug), {
      cache: "no-store",
      signal: AbortSignal.timeout(API_CONFIG.cms.timeouts.defaultMs),
    });

    if (res.status === 404) {
      return NextResponse.json({
        success: true,
        data: { entity: null, snapshot: null, recentReviews: [] },
      });
    }

    const body = await res.json().catch(() => ({}));
    return NextResponse.json(body, { status: res.status });
  } catch {
    return NextResponse.json(
      {
        success: true,
        data: { entity: null, snapshot: null, recentReviews: [] },
      },
      { status: 200 }
    );
  }
}
