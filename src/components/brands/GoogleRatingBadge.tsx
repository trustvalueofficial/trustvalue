"use client";

import React from "react";

export interface GoogleRatingBadgeProps {
  rating: number | null;
  ratingCount: number;
  headBranchRating: number | null;
  headBranchReviewCount: number;
  localRating: number | null;
  localReviewCount: number;
  branchCount: number;
  isThinSample: boolean;
  mapsUri: string | null;
  displayName: string | null;
  formattedAddress: string | null;
  scope: "ENTITY" | "BRAND_HEAD_BRANCH" | null;
  branchLabel: string | null;
  providerName: string;
}

/**
 * Compact modern KPI strip displaying Google Maps Head Branch & 100 km local ratings
 * in the exact card visual language of the TrustValue standing section.
 */
export function GoogleRatingBadge({
  rating,
  ratingCount,
  headBranchRating,
  headBranchReviewCount,
  localRating,
  localReviewCount,
  branchCount,
  isThinSample,
  mapsUri,
  displayName,
  formattedAddress,
  scope,
  branchLabel,
  providerName,
}: GoogleRatingBadgeProps) {
  if (rating === null) return null;

  const subLine = branchCount > 1 ? `100 km · ${branchCount} branches` : "100 km";

  const content = (
    <div className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex-shrink-0"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
          <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            fill="#4285F4"
          />
          <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
          />
          <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
          />
          <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
          />
        </svg>
      </span>

      <div className="min-w-0">
        <div className="flex items-center gap-1 leading-none">
          <span className="text-[15px] font-extrabold text-[#071B46] tracking-tight">
            {rating.toFixed(1)}
          </span>
          <span className="text-[11px] font-bold text-[#667085]">/ 5</span>
          <i className="fa-solid fa-star text-[#F59E0B] text-[10.5px] ml-0.5" aria-hidden="true" />
          {isThinSample && (
            <span className="ml-1 px-1.5 py-0.5 rounded-full bg-[#FFF7ED] text-[#C2410C] border border-[#FED7AA] text-[8.5px] font-extrabold uppercase tracking-wider leading-none">
              Thin sample
            </span>
          )}
        </div>
        <div className="text-[9.5px] font-bold text-[#667085] uppercase tracking-wider mt-1 leading-none">
          Google Rating
        </div>
        <div className="text-[10px] font-semibold text-[#667085] mt-0.5 leading-none">
          {subLine}
        </div>
      </div>

      {mapsUri && (
        <i
          className="fa-solid fa-arrow-up-right-from-square text-[10px] text-[#94A3B8] group-hover:text-[#FF5A0A] transition-colors ml-1 flex-shrink-0"
          aria-hidden="true"
        />
      )}
    </div>
  );

  const wrapperClass =
    "group inline-flex items-center px-3.5 py-2 rounded-xl border border-[#DCE2EB] bg-white shadow-2xs hover:border-[#FFAA00]/80 hover:shadow-sm transition-all no-underline";

  const tooltip = formattedAddress
    ? `Google Maps HQ: ${formattedAddress}`
    : displayName || "View on Google Maps";

  if (mapsUri) {
    return (
      <a
        href={mapsUri}
        target="_blank"
        rel="nofollow noopener noreferrer"
        title={tooltip}
        className={wrapperClass}
      >
        {content}
      </a>
    );
  }

  return (
    <div title={tooltip} className={wrapperClass}>
      {content}
    </div>
  );
}
