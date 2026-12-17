import { API_CONFIG } from "@/config";

export const DEFAULT_AVERAGE_TRUST_SCORE = 50;

/**
 * Fetch the live TrustScore snapshot for an entity slug directly from the backend API.
 * Falls back to the neutral average baseline (50) when unrated or unreachable.
 */
export async function fetchLiveTrustScore(
  slug: string,
  fallback = DEFAULT_AVERAGE_TRUST_SCORE
): Promise<number> {
  const clean = slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!clean) return fallback;

  try {
    const res = await fetch(API_CONFIG.backend.endpoints.trustScoreBySlug(clean), {
      cache: "no-store",
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return fallback;
    const json = await res.json();
    const score = json?.data?.snapshot?.score;
    return typeof score === "number" && Number.isFinite(score) ? Number(score.toFixed(1)) : fallback;
  } catch {
    return fallback;
  }
}
