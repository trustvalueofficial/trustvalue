"use client";

import React, { useEffect, useState } from "react";
import { readStoredUser } from "@/lib/clientSession";
import { SignInPromptModal, type PromptUser } from "./SignInPromptModal";

export interface TrustScoreDriver {
  paramId: string;
  effect: number;
}

export interface TrustScoreSnapshotData {
  score: number | null;
  confidence: "HIGH" | "MEDIUM" | "LOW";
  coverage: number;
  trend: "IMPROVING" | "STABLE" | "DECLINING" | "INSUFFICIENT";
  drivers?: TrustScoreDriver[];
}

export interface VisibleReviewItem {
  id: string;
  authorRef: string;
  rating: number | null;
  body: string;
  verification: string;
  observedAt: string;
}

export interface LiveWidgetMetaUpdate {
  score: number;
  googleRating?: number | null;
  googleRatingCount?: number;
  googleHeadBranchRating?: number | null;
  googleHeadBranchReviewCount?: number;
  googleLocalRating?: number | null;
  googleLocalReviewCount?: number;
  googleBranchCount?: number;
  googleIsThinSample?: boolean;
  googleMapsUri?: string | null;
  googleDisplayName?: string | null;
  googleFormattedAddress?: string | null;
  googleScope?: "ENTITY" | "BRAND_HEAD_BRANCH" | null;
  googleBranchLabel?: string | null;
  trustValueReviewCount?: number;
}

export interface TrustScoreWidgetProps {
  entitySlug: string;
  entityName: string;
  entityLevel: "BRAND" | "PRODUCT" | "CATEGORY" | "ORG";
  industry: string;
  parentSlug?: string;
  parentName?: string;
  hqHint?: string;
  fallbackScore?: number;
  title?: string;
  subtitle?: string;
  onScoreUpdate?: (score: number, meta?: LiveWidgetMetaUpdate) => void;
}

const RATING_LABELS: Record<number, { label: string; color: string; desc: string }> = {
  1: { label: "Poor", color: "#EF4444", desc: "Serious issues, unresolved grievance, or trust breakdown." },
  2: { label: "Below Average", color: "#F97316", desc: "Noticeable friction, delays, or hidden terms." },
  3: { label: "Mixed / Neutral", color: "#F59E0B", desc: "Acceptable service with room for clearer standards." },
  4: { label: "Good", color: "#10B981", desc: "Reliable experience and fair communication." },
  5: { label: "Recommended", color: "#059669", desc: "Transparent, timely, and delivered as promised." },
};

function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180);
}

export function TrustScoreWidget({
  entitySlug,
  entityName,
  entityLevel,
  industry,
  parentSlug,
  parentName,
  hqHint,
  fallbackScore,
  title,
  subtitle,
  onScoreUpdate,
}: TrustScoreWidgetProps) {
  const cleanSlug = sanitizeSlug(entitySlug);

  const [snapshot, setSnapshot] = useState<TrustScoreSnapshotData | null>(null);
  const [recentReviews, setRecentReviews] = useState<VisibleReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [signedInUser, setSignedInUser] = useState<PromptUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [selectedRating, setSelectedRating] = useState<number>(5);
  const [reviewBody, setReviewBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "warn" | "err"; text: string } | null>(null);

  useEffect(() => {
    const syncUser = () => {
      setSignedInUser(readStoredUser<PromptUser>());
    };
    syncUser();
    window.addEventListener("tv-user-updated", syncUser);
    window.addEventListener("storage", syncUser);
    return () => {
      window.removeEventListener("tv-user-updated", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  const loadScore = async () => {
    if (!cleanSlug) {
      setLoading(false);
      return;
    }
    try {
      const qs = new URLSearchParams({
        slug: cleanSlug,
        name: entityName,
        level: entityLevel,
        industry: sanitizeSlug(industry) || "universal",
      });
      if (parentSlug) qs.set("parentSlug", sanitizeSlug(parentSlug));
      if (parentName) qs.set("parentName", parentName);
      if (hqHint) qs.set("hqHint", hqHint);
      const res = await fetch(`/api/trust-score?${qs.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (json?.success && json.data) {
        const snap = json.data.snapshot as TrustScoreSnapshotData | null;
        const g = json.data.google;
        const tvCount = typeof json.data.trustValueReviewCount === "number" ? json.data.trustValueReviewCount : undefined;
        setSnapshot(snap);
        setRecentReviews(Array.isArray(json.data.recentReviews) ? json.data.recentReviews : []);
        if (snap?.score != null && onScoreUpdate) {
          const rounded = Number(snap.score.toFixed(1));
          onScoreUpdate(rounded, {
            score: rounded,
            googleRating: typeof g?.googleRating === "number" ? Number(g.googleRating.toFixed(1)) : null,
            googleRatingCount: typeof g?.googleRatingCount === "number" ? g.googleRatingCount : 0,
            googleHeadBranchRating:
              typeof g?.googleHeadBranchRating === "number" ? Number(g.googleHeadBranchRating.toFixed(1)) : null,
            googleHeadBranchReviewCount:
              typeof g?.googleHeadBranchReviewCount === "number" ? g.googleHeadBranchReviewCount : 0,
            googleLocalRating:
              typeof g?.googleLocalRating === "number" ? Number(g.googleLocalRating.toFixed(1)) : null,
            googleLocalReviewCount:
              typeof g?.googleLocalReviewCount === "number" ? g.googleLocalReviewCount : 0,
            googleBranchCount: typeof g?.googleBranchCount === "number" ? g.googleBranchCount : 0,
            googleIsThinSample: Boolean(g?.googleIsThinSample),
            googleMapsUri: typeof g?.googleMapsUri === "string" ? g.googleMapsUri : null,
            googleDisplayName: typeof g?.googleDisplayName === "string" ? g.googleDisplayName : null,
            googleFormattedAddress:
              typeof g?.googleFormattedAddress === "string" ? g.googleFormattedAddress : null,
            googleScope:
              g?.googleScope === "ENTITY" || g?.googleScope === "BRAND_HEAD_BRANCH"
                ? g.googleScope
                : null,
            googleBranchLabel: typeof g?.googleBranchLabel === "string" ? g.googleBranchLabel : null,
            trustValueReviewCount: tvCount,
          });
        }
      }
    } catch {
      // Keep graceful fallback display when offline
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadScore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleanSlug]);

  const submitRatingNow = async () => {
    if (!cleanSlug || submitting) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/trust-score/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entitySlug: cleanSlug,
          entityName,
          entityLevel,
          industry: sanitizeSlug(industry) || "universal",
          parentSlug: parentSlug ? sanitizeSlug(parentSlug) : undefined,
          parentName: parentName || undefined,
          hqHint: hqHint || undefined,
          rating: selectedRating,
          body: reviewBody.trim(),
        }),
      });
      const json = await res.json();

      if (res.status === 401 || json?.code === "AUTH_REQUIRED") {
        setAuthModalOpen(true);
        return;
      }

      if (!res.ok || !json?.success) {
        setFeedback({
          kind: "err",
          text: json?.message || "Could not submit your rating right now.",
        });
        return;
      }

      const d = json.data;
      if (d?.snapshot) {
        setSnapshot(d.snapshot);
        if (d.snapshot.score != null && onScoreUpdate) {
          const rounded = Number(d.snapshot.score.toFixed(1));
          const g = d.google;
          onScoreUpdate(rounded, {
            score: rounded,
            googleRating: typeof g?.googleRating === "number" ? Number(g.googleRating.toFixed(1)) : null,
            googleRatingCount: typeof g?.googleRatingCount === "number" ? g.googleRatingCount : 0,
            googleHeadBranchRating:
              typeof g?.googleHeadBranchRating === "number" ? Number(g.googleHeadBranchRating.toFixed(1)) : null,
            googleHeadBranchReviewCount:
              typeof g?.googleHeadBranchReviewCount === "number" ? g.googleHeadBranchReviewCount : 0,
            googleLocalRating:
              typeof g?.googleLocalRating === "number" ? Number(g.googleLocalRating.toFixed(1)) : null,
            googleLocalReviewCount:
              typeof g?.googleLocalReviewCount === "number" ? g.googleLocalReviewCount : 0,
            googleBranchCount: typeof g?.googleBranchCount === "number" ? g.googleBranchCount : 0,
            googleIsThinSample: Boolean(g?.googleIsThinSample),
            googleMapsUri: typeof g?.googleMapsUri === "string" ? g.googleMapsUri : null,
            googleDisplayName: typeof g?.googleDisplayName === "string" ? g.googleDisplayName : null,
            googleFormattedAddress:
              typeof g?.googleFormattedAddress === "string" ? g.googleFormattedAddress : null,
            googleScope:
              g?.googleScope === "ENTITY" || g?.googleScope === "BRAND_HEAD_BRANCH"
                ? g.googleScope
                : null,
            googleBranchLabel: typeof g?.googleBranchLabel === "string" ? g.googleBranchLabel : null,
            trustValueReviewCount: typeof d.trustValueReviewCount === "number" ? d.trustValueReviewCount : undefined,
          });
        }
      }

      if (d?.status === "FILTERED") {
        setFeedback({
          kind: "warn",
          text: "Your submission was flagged by our anti-spam check and queued for moderator review.",
        });
      } else {
        setFeedback({
          kind: "ok",
          text: "Rating recorded & Trust Score updated!",
        });
        setReviewBody("");
        void loadScore();
      }
    } catch {
      setFeedback({
        kind: "err",
        text: "Network error while saving your rating.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cleanSlug || submitting) return;

    if (!signedInUser) {
      setAuthModalOpen(true);
      return;
    }

    await submitRatingNow();
  };

  const displayScore =
    snapshot?.score != null
      ? snapshot.score.toFixed(1)
      : (fallbackScore ?? 40).toFixed(1);
  const activeRatingMeta = RATING_LABELS[selectedRating] ?? RATING_LABELS[5]!;

  return (
    <>
      <div
        style={{
          backgroundColor: "#FFFFFF",
          border: "1px solid #DCE2EB",
          borderRadius: "16px",
          padding: "20px",
          marginTop: "16px",
          marginBottom: "16px",
          boxShadow: "0 1px 3px rgba(7, 27, 70, 0.04)",
        }}
      >
        {/* Top Score Header */}
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "16px", paddingBottom: "16px", borderBottom: "1px solid #E2E8F0" }}>
          <div>
            <span style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#FF5A0A" }}>
              Live TrustValue Score · {entityLevel}
            </span>
            <h3 style={{ margin: "4px 0 2px", fontSize: "18px", fontWeight: 800, color: "#071B46" }}>
              {title || `Rate & Review ${entityName}`}
            </h3>
            <p style={{ margin: 0, fontSize: "12.5px", color: "#667085" }}>
              {subtitle || "Every verified rating is checked for spam, saved permanently, and weighted into the live score."}
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px", backgroundColor: "#06132F", color: "#FFFFFF", padding: "10px 16px", borderRadius: "12px" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "24px", fontWeight: 900, lineHeight: 1, color: "#2FD08A" }}>
                {loading ? "..." : displayScore}
              </div>
              <div style={{ fontSize: "10px", color: "#CBD5E1", marginTop: "3px" }}>OUT OF 100</div>
            </div>
            <div style={{ borderLeft: "1px solid rgba(255,255,255,0.16)", paddingLeft: "12px", fontSize: "11.5px", lineHeight: 1.45 }}>
              <div>
                Confidence: <strong style={{ color: "#22D3EE" }}>{snapshot?.confidence || "LOW"}</strong>
              </div>
              <div>
                Trend: <strong style={{ color: "#FFFFFF" }}>{snapshot?.trend || "INSUFFICIENT"}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Rating & Review Form */}
        <form onSubmit={handleSubmit} style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", flexWrap: "wrap", gap: "8px" }}>
              <span style={{ fontSize: "13px", fontWeight: 700, color: "#071B46" }}>
                How was your experience?
              </span>
              <span
                style={{
                  fontSize: "11.5px",
                  fontWeight: 700,
                  padding: "3px 10px",
                  borderRadius: "9999px",
                  backgroundColor: "#EEF2F7",
                  color: activeRatingMeta.color,
                }}
              >
                {selectedRating}/5 · {activeRatingMeta.label}
              </span>
            </div>

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {[1, 2, 3, 4, 5].map((star) => {
                const isSelected = selectedRating === star;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setSelectedRating(star)}
                    style={{
                      padding: "8px 14px",
                      borderRadius: "10px",
                      backgroundColor: isSelected ? "#06132F" : "#F8FAFC",
                      color: isSelected ? "#FFFFFF" : "#334155",
                      border: isSelected ? "1px solid #06132F" : "1px solid #CBD5E1",
                      fontSize: "13px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {star} ★
                  </button>
                );
              })}
            </div>
            <p style={{ margin: "6px 0 0", fontSize: "12px", color: "#667085" }}>{activeRatingMeta.desc}</p>
          </div>

          <input
            type="text"
            value={reviewBody}
            onChange={(e) => setReviewBody(e.target.value)}
            placeholder="Share details (optional — e.g. payout speed, support, hidden fees)"
            maxLength={5000}
            style={{
              padding: "10px 12px",
              borderRadius: "10px",
              border: "1px solid #CBD5E1",
              fontSize: "13px",
              color: "#0F172A",
              backgroundColor: "#FAFBFD",
            }}
          />

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px" }}>
            <span style={{ fontSize: "11.5px", color: "#667085" }}>
              {feedback ? (
                <strong
                  style={{
                    color:
                      feedback.kind === "ok"
                        ? "#059669"
                        : feedback.kind === "warn"
                          ? "#D97706"
                          : "#DC2626",
                  }}
                >
                  {feedback.text}
                </strong>
              ) : signedInUser ? (
                <span>
                  Posting as <strong style={{ color: "#071B46" }}>{signedInUser.name}</strong> ✓
                </span>
              ) : (
                "Sign in on submit · Name & email only"
              )}
            </span>

            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: "10px 20px",
                backgroundColor: "#FF5A0A",
                color: "#06132F",
                borderRadius: "9999px",
                border: "none",
                fontSize: "13px",
                fontWeight: 800,
                cursor: submitting ? "not-allowed" : "pointer",
                opacity: submitting ? 0.7 : 1,
              }}
            >
              {submitting ? "Submitting..." : "Submit Rating"}
            </button>
          </div>
        </form>
      </div>

      <SignInPromptModal
        open={authModalOpen}
        actionLabel={`submit your rating for ${entityName}`}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(user) => {
          setSignedInUser(user);
          setAuthModalOpen(false);
          void submitRatingNow();
        }}
      />
    </>
  );
}
