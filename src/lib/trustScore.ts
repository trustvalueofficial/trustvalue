import { API_CONFIG } from "@/config";

export const DEFAULT_AVERAGE_TRUST_SCORE = 40;

export interface LiveTrustScoreData {
  score: number;
  googleRating: number | null;
  googleRatingCount: number;
  googleHeadBranchRating: number | null;
  googleHeadBranchReviewCount: number;
  googleLocalRating: number | null;
  googleLocalReviewCount: number;
  googleBranchCount: number;
  googleRadiusKm: number | null;
  googleIsThinSample: boolean;
  googleMapsUri: string | null;
  googleDisplayName: string | null;
  googleFormattedAddress: string | null;
  googleScope: "ENTITY" | "BRAND_HEAD_BRANCH" | null;
  googleBranchLabel: string | null;
  trustValueReviewCount: number;
}

const emptyTrustScoreData = (score: number): LiveTrustScoreData => ({
  score,
  googleRating: null,
  googleRatingCount: 0,
  googleHeadBranchRating: null,
  googleHeadBranchReviewCount: 0,
  googleLocalRating: null,
  googleLocalReviewCount: 0,
  googleBranchCount: 0,
  googleRadiusKm: null,
  googleIsThinSample: false,
  googleMapsUri: null,
  googleDisplayName: null,
  googleFormattedAddress: null,
  googleScope: null,
  googleBranchLabel: null,
  trustValueReviewCount: 0,
});

/**
 * Derive an HQ city / address hint from structured CMS provider metadata or description
 * ("...headquartered in Mumbai."), shared by both brand pages and product offering pages.
 */
export function extractProviderHqHint(
  provider?: { headOffice?: string },
  profile?: { description?: string; facts?: Array<{ key: string; val: string }> },
): string | undefined {
  if (provider?.headOffice?.trim()) return provider.headOffice.trim();
  const hqFact = (profile?.facts || []).find((f) => /head\s*(office|quarters)|\bhq\b/i.test(f.key));
  if (hqFact?.val?.trim()) return hqFact.val.trim();
  const descMatch = profile?.description?.match(/headquartered in ([^.,;]+)/i);
  if (descMatch?.[1]?.trim()) return descMatch[1].trim();
  return undefined;
}

/**
 * Fetch the live TrustScore snapshot + Google Maps Head Branch stats from the backend API.
 * Falls back to the conservative 40/100 baseline when unrated or unreachable.
 */
export async function fetchLiveTrustScoreData(
  slug: string,
  opts?: {
    name?: string;
    level?: "BRAND" | "PRODUCT" | "CATEGORY" | "ORG";
    industry?: string;
    parentSlug?: string;
    parentName?: string;
    hqHint?: string;
    googlePlaceId?: string;
    fallbackScore?: number;
  }
): Promise<LiveTrustScoreData> {
  const fallback = opts?.fallbackScore ?? DEFAULT_AVERAGE_TRUST_SCORE;
  const clean = slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (!clean) {
    return emptyTrustScoreData(fallback);
  }

  try {
    const qs = new URLSearchParams();
    if (opts?.name) qs.set("name", opts.name);
    if (opts?.level) qs.set("level", opts.level);
    if (opts?.industry) qs.set("industry", opts.industry);
    if (opts?.parentSlug) qs.set("parentSlug", opts.parentSlug);
    if (opts?.parentName) qs.set("parentName", opts.parentName);
    if (opts?.hqHint) qs.set("hqHint", opts.hqHint);
    if (opts?.googlePlaceId) qs.set("googlePlaceId", opts.googlePlaceId);
    const queryStr = qs.toString();
    const url = `${API_CONFIG.backend.endpoints.trustScoreBySlug(clean)}${queryStr ? `?${queryStr}` : ""}`;

    const res = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) {
      return emptyTrustScoreData(fallback);
    }

    const json = await res.json();
    const d = json?.data;
    const rawScore = d?.snapshot?.score;
    const score =
      typeof rawScore === "number" && Number.isFinite(rawScore)
        ? Number(rawScore.toFixed(1))
        : fallback;

    const g = d?.google;
    const googleRating =
      typeof g?.googleRating === "number" && Number.isFinite(g.googleRating)
        ? Number(g.googleRating.toFixed(1))
        : null;
    const googleRatingCount =
      typeof g?.googleRatingCount === "number" && Number.isFinite(g.googleRatingCount)
        ? Math.max(0, Math.round(g.googleRatingCount))
        : 0;
    const googleHeadBranchRating =
      typeof g?.googleHeadBranchRating === "number" && Number.isFinite(g.googleHeadBranchRating)
        ? Number(g.googleHeadBranchRating.toFixed(1))
        : null;
    const googleHeadBranchReviewCount =
      typeof g?.googleHeadBranchReviewCount === "number" &&
      Number.isFinite(g.googleHeadBranchReviewCount)
        ? Math.max(0, Math.round(g.googleHeadBranchReviewCount))
        : 0;
    const googleLocalRating =
      typeof g?.googleLocalRating === "number" && Number.isFinite(g.googleLocalRating)
        ? Number(g.googleLocalRating.toFixed(1))
        : null;
    const googleLocalReviewCount =
      typeof g?.googleLocalReviewCount === "number" && Number.isFinite(g.googleLocalReviewCount)
        ? Math.max(0, Math.round(g.googleLocalReviewCount))
        : 0;
    const googleBranchCount =
      typeof g?.googleBranchCount === "number" && Number.isFinite(g.googleBranchCount)
        ? Math.max(0, Math.round(g.googleBranchCount))
        : 0;
    const googleRadiusKm =
      typeof g?.googleRadiusKm === "number" && Number.isFinite(g.googleRadiusKm)
        ? Math.round(g.googleRadiusKm)
        : null;
    const googleIsThinSample = Boolean(g?.googleIsThinSample) || (googleRatingCount > 0 && googleRatingCount < 30);
    const googleMapsUri = typeof g?.googleMapsUri === "string" ? g.googleMapsUri : null;
    const googleDisplayName = typeof g?.googleDisplayName === "string" ? g.googleDisplayName : null;
    const googleFormattedAddress =
      typeof g?.googleFormattedAddress === "string" ? g.googleFormattedAddress : null;
    const googleScope =
      g?.googleScope === "ENTITY" || g?.googleScope === "BRAND_HEAD_BRANCH"
        ? g.googleScope
        : null;
    const googleBranchLabel = typeof g?.googleBranchLabel === "string" ? g.googleBranchLabel : null;
    const trustValueReviewCount =
      typeof d?.trustValueReviewCount === "number" && Number.isFinite(d.trustValueReviewCount)
        ? Math.max(0, Math.round(d.trustValueReviewCount))
        : 0;

    return {
      score,
      googleRating,
      googleRatingCount,
      googleHeadBranchRating,
      googleHeadBranchReviewCount,
      googleLocalRating,
      googleLocalReviewCount,
      googleBranchCount,
      googleRadiusKm,
      googleIsThinSample,
      googleMapsUri,
      googleDisplayName,
      googleFormattedAddress,
      googleScope,
      googleBranchLabel,
      trustValueReviewCount,
    };
  } catch {
    return emptyTrustScoreData(fallback);
  }
}

export async function fetchLiveTrustScore(
  slug: string,
  fallback = DEFAULT_AVERAGE_TRUST_SCORE
): Promise<number> {
  const data = await fetchLiveTrustScoreData(slug, { fallbackScore: fallback });
  return data.score;
}
