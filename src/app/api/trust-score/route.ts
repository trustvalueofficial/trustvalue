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

  const forward = new URLSearchParams();
  for (const key of ["name", "level", "industry", "parentSlug", "parentName", "hqHint", "googlePlaceId", "sync"] as const) {
    const val = req.nextUrl.searchParams.get(key);
    if (val && val.trim()) forward.set(key, val.trim());
  }
  const qs = forward.toString();
  const targetUrl = `${API_CONFIG.backend.endpoints.trustScoreBySlug(slug)}${qs ? `?${qs}` : ""}`;

  try {
    const res = await fetch(targetUrl, {
      cache: "no-store",
      signal: AbortSignal.timeout(API_CONFIG.cms.timeouts.defaultMs),
    });

    if (res.status === 404) {
      return NextResponse.json({
        success: true,
        data: {
          entity: null,
          snapshot: null,
          recentReviews: [],
          google: null,
          trustValueReviewCount: 0,
        },
      });
    }

    const body = await res.json().catch(() => ({}));
    return NextResponse.json(body, { status: res.status });
  } catch {
    return NextResponse.json(
      {
        success: true,
        data: {
          entity: null,
          snapshot: null,
          recentReviews: [],
          google: null,
          trustValueReviewCount: 0,
        },
      },
      { status: 200 }
    );
  }
}
