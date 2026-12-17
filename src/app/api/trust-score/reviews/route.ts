import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { API_CONFIG } from "@/config";
import { getVerifiedSessionUser } from "@/lib/otpSession";

export async function POST(req: NextRequest) {
  try {
    const sessionUser = getVerifiedSessionUser(req);
    if (!sessionUser) {
      return NextResponse.json(
        {
          success: false,
          code: "AUTH_REQUIRED",
          message: "Please sign in or create an account to submit your rating or comment.",
        },
        { status: 401 }
      );
    }

    const body = await req.json();
    const forwardedFor =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "web-visitor";

    const fingerprint = crypto
      .createHash("sha256")
      .update(sessionUser.id)
      .digest("hex")
      .slice(0, 32);

    const payload = {
      ...body,
      authorName: sessionUser.name,
      verification: sessionUser.phone ? "PHONE" : "EMAIL",
      deviceFingerprint: fingerprint,
    };

    const res = await fetch(API_CONFIG.backend.endpoints.trustScoreReviews, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": forwardedFor,
      },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(API_CONFIG.cms.timeouts.defaultMs),
    });

    const json = await res.json().catch(() => ({
      success: false,
      message: "Invalid response from TrustScore API",
    }));

    return NextResponse.json(json, { status: res.status });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to submit review",
      },
      { status: 500 }
    );
  }
}
