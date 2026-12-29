"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";

import CompareSection, { ComparePeerItem } from "@/components/compare/CompareSection";
import { TrustScoreWidget } from "@/components/trustscorecomponent";
import { GoogleRatingBadge } from "./GoogleRatingBadge";

export interface FactItem {
  key: string;
  val: string;
  citation?: string;
}

export interface WarningItem {
  text: string;
  citation?: string;
}

export interface NewsItem {
  date: string;
  title: string;
  desc: string;
  url?: string;
  source?: string;
  citation?: string;
}

export interface BrandProductItem {
  slug: string;
  name: string;
  categoryName?: string;
  summary?: string;
  badge?: string;
  metrics?: { label: string; value: string }[];
  href: string;
}

export interface BrandDetailLayoutProps {
  entityType?: "plan" | "product" | "brand";
  entitySlug?: string;
  title?: string;
  categoryName?: string;
  categorySlug?: string;
  providerName?: string;
  providerSlug?: string;
  sectorSlug?: string;
  summary?: string;
  lastVerified?: string;
  claimSettlementRatio?: string;
  solvencyRatio?: string;
  turnaroundDays?: string;
  trustScore?: number;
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
  hqHint?: string;
  facts?: FactItem[];
  warnings?: WarningItem[];
  newsList?: NewsItem[];
  aboutContent?: string[];
  products?: BrandProductItem[];
  comparePeers?: ComparePeerItem[];
  sameBrandComparePeers?: ComparePeerItem[];
  allCompareOptions?: { slug: string; name: string; brandName?: string }[];
  faqs?: { question: string; answer: string }[];
}

export default function BrandDetailLayout({
  entityType = "plan",
  entitySlug,
  title = "Northwind Term Shield",
  categoryName = "Term plan",
  categorySlug = "life/term-insurance",
  providerName = "Northwind Life Insurance",
  providerSlug = "northwind",
  sectorSlug = "insurance",
  summary = "Pure risk individual life protection with zero co-pay, guaranteed claims escalation SLA, and terminal illness rider.",
  lastVerified = "2026-10-29",
  claimSettlementRatio = "98.10%",
  solvencyRatio = "2.12x",
  turnaroundDays = "4.2 days",
  trustScore = 40,
  googleRating = null,
  googleRatingCount = 0,
  googleHeadBranchRating = null,
  googleHeadBranchReviewCount = 0,
  googleLocalRating = null,
  googleLocalReviewCount = 0,
  googleBranchCount = 0,
  googleIsThinSample = false,
  googleMapsUri = null,
  googleDisplayName = null,
  googleFormattedAddress = null,
  googleScope = null,
  googleBranchLabel = null,
  trustValueReviewCount = 0,
  hqHint,
  facts,
  warnings,
  newsList,
  aboutContent,
  products,
  comparePeers,
  sameBrandComparePeers,
  allCompareOptions,
  faqs,
}: BrandDetailLayoutProps) {
  // Accordion state: single-open so only one FAQ item is open at a time
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const toggleFaq = (idx: number) => {
    setOpenFaqIndex((prev) => (prev === idx ? null : idx));
  };

  const defaultFaqs = faqs && faqs.length > 0 ? faqs : [
    {
      question: "What happens if I stop paying premiums?",
      answer: "A grace period of 30 days is allowed for annual premium modes. If payment is not received within grace, pure risk cover lapses without surrender value.",
    },
    {
      question: "Can this policy be challenged after 3 years?",
      answer: "Under Section 45 of the Insurance Act 1938, no policy of life insurance can be called into question by an insurer after 3 continuous years on any ground whatsoever.",
    },
    {
      question: "How are claims escalated and verified?",
      answer: "Claims are processed directly through the insurer's audited nodal grievance officer with strict IRDAI turnaround SLAs (average 4.6 days). Nominees submit death certification and original policy documents for zero-broker settlement.",
    },
    {
      question: "Is there a free-look period for cancellations?",
      answer: "Yes, policyholders receive a statutory 30-day free-look period from receipt of digital or physical policy documents to review terms and request a 100% refund (less proportionate risk premium).",
    },
  ];

  // Story player states (Independent standalone summary of whole page)
  const [activeCard, setActiveCard] = useState<number>(0); // Starts at Card 0 (New on TrustValue)
  const [storyProgress, setStoryProgress] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isHolding, setIsHolding] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [fullScreenModal, setFullScreenModal] = useState<boolean>(false);
  const [activeNavTab, setActiveNavTab] = useState<string>("standing");

  const touchStartY = useRef<number>(0);
  const holdTimerRef = useRef<NodeJS.Timeout | null>(null);
  const productsScrollRef = useRef<HTMLDivElement>(null);

  const scrollProducts = (direction: "left" | "right") => {
    if (productsScrollRef.current) {
      const offset = direction === "left" ? -330 : 330;
      productsScrollRef.current.scrollBy({ left: offset, behavior: "smooth" });
    }
  };

  // Interactive question input state
  const [questionText, setQuestionText] = useState("");
  const [questionSubmitted, setQuestionSubmitted] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  // Live TrustScore & Google reference synced from TrustScoreWidget
  const [liveTrustScore, setLiveTrustScore] = useState<number>(trustScore);
  const [liveGoogleRating, setLiveGoogleRating] = useState<number | null>(googleRating);
  const [liveGoogleCount, setLiveGoogleCount] = useState<number>(googleRatingCount);
  const [liveHeadBranchRating, setLiveHeadBranchRating] = useState<number | null>(googleHeadBranchRating);
  const [liveHeadBranchCount, setLiveHeadBranchCount] = useState<number>(googleHeadBranchReviewCount);
  const [liveLocalRating, setLiveLocalRating] = useState<number | null>(googleLocalRating);
  const [liveLocalCount, setLiveLocalCount] = useState<number>(googleLocalReviewCount);
  const [liveGoogleBranches, setLiveGoogleBranches] = useState<number>(googleBranchCount);
  const [liveGoogleThin, setLiveGoogleThin] = useState<boolean>(googleIsThinSample);
  const [liveGoogleUri, setLiveGoogleUri] = useState<string | null>(googleMapsUri);
  const [liveGoogleDisplayName, setLiveGoogleDisplayName] = useState<string | null>(googleDisplayName);
  const [liveGoogleAddress, setLiveGoogleAddress] = useState<string | null>(googleFormattedAddress);
  const [liveGoogleScope, setLiveGoogleScope] = useState<"ENTITY" | "BRAND_HEAD_BRANCH" | null>(googleScope);
  const [liveGoogleBranchLabel, setLiveGoogleBranchLabel] = useState<string | null>(googleBranchLabel);
  const [liveTvCount, setLiveTvCount] = useState<number>(trustValueReviewCount);
  useEffect(() => {
    setLiveTrustScore(trustScore);
    setLiveGoogleRating(googleRating);
    setLiveGoogleCount(googleRatingCount);
    setLiveHeadBranchRating(googleHeadBranchRating);
    setLiveHeadBranchCount(googleHeadBranchReviewCount);
    setLiveLocalRating(googleLocalRating);
    setLiveLocalCount(googleLocalReviewCount);
    setLiveGoogleBranches(googleBranchCount);
    setLiveGoogleThin(googleIsThinSample);
    setLiveGoogleUri(googleMapsUri);
    setLiveGoogleDisplayName(googleDisplayName);
    setLiveGoogleAddress(googleFormattedAddress);
    setLiveGoogleScope(googleScope);
    setLiveGoogleBranchLabel(googleBranchLabel);
    setLiveTvCount(trustValueReviewCount);
  }, [
    trustScore,
    googleRating,
    googleRatingCount,
    googleHeadBranchRating,
    googleHeadBranchReviewCount,
    googleLocalRating,
    googleLocalReviewCount,
    googleBranchCount,
    googleIsThinSample,
    googleMapsUri,
    googleDisplayName,
    googleFormattedAddress,
    googleScope,
    googleBranchLabel,
    trustValueReviewCount,
  ]);

  const [showRateSection, setShowRateSection] = useState(false);
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);

  // Subtle Web Audio chime on card advance
  const playBeep = (freq = 440) => {
    if (isMuted) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.13);
    } catch {
      // Audio autoplay policy fallback
    }
  };

  // 6 Story Cards: clean, balanced summary of whole page
  const storyCards = [
    {
      id: "standing",
      index: 1,
      name: "Standing & Score",
      badgeText: "NEW ON TRUSTVALUE",
      badge: "Card 1 of 6",
      renderBody: () => (
        <div className="flex flex-col items-center justify-center my-auto py-2 text-center w-full">
          <div className="relative w-24 h-24 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="10" />
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="#2FD08A"
                strokeWidth="10"
                strokeDasharray="251"
                strokeDashoffset={Math.round(251 * (1 - Math.max(0, Math.min(100, liveTrustScore)) / 100))}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-extrabold text-white leading-none">{liveTrustScore}</span>
              <span className="text-[9px] uppercase font-bold text-[#2FD08A] tracking-wider mt-0.5">Live / 100</span>
            </div>
          </div>
          <div className="text-sm font-extrabold text-white mt-2.5">Category Leader</div>
          <p className="text-[11px] text-white/80 text-center mt-1 max-w-[210px] leading-snug font-medium">
            IRDAI Solvency 2.12x • 0 Unresolved Grievances
          </p>
        </div>
      ),
      renderStoryBody: () => (
        <div className="flex flex-col items-center justify-center text-center py-4 w-full">
          <div className="relative w-36 h-36 flex items-center justify-center mb-4">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="11" />
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke="#FF5A0A"
                strokeWidth="11"
                strokeDasharray="314"
                strokeDashoffset={Math.round(314 * (1 - Math.max(0, Math.min(100, liveTrustScore)) / 100))}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
              <span className="text-[32px] font-black text-white leading-none tracking-tight">{liveTrustScore}</span>
              <span className="text-[9.5px] font-extrabold text-[#2FD08A] mt-1.5 tracking-wider uppercase leading-[1.15] max-w-[84px]">
                Live TrustScore
              </span>
            </div>
          </div>
          <div className="text-base font-extrabold text-white">Verified Customer &amp; Audit Score</div>
          <div className="mt-3 flex flex-wrap justify-center gap-2 max-w-[280px]">
            <span className="px-2.5 py-1 rounded-md bg-white/10 text-xs font-semibold text-white">IRDAI Solvency: {solvencyRatio}</span>
            <span className="px-2.5 py-1 rounded-md bg-white/10 text-xs font-semibold text-white">Claim Speed: {turnaroundDays}</span>
          </div>
          <p className="text-xs text-white/80 mt-3 max-w-[260px] leading-relaxed">
            Zero unresolved policyholder complaints on official council register.
          </p>
        </div>
      ),
    },
    {
      id: "the-facts",
      index: 2,
      name: "The Facts",
      badgeText: "IN 10 SECONDS",
      badge: "Card 2 of 6",
      renderBody: () => (
        <div className="flex flex-col items-center justify-center my-auto py-2 w-full px-2 text-center">
          <div className="text-xs font-bold text-[#FFAA00] uppercase tracking-wider mb-2">Key Policy Terms</div>
          <div className="w-full space-y-2">
            <div className="bg-white/10 rounded-xl p-2.5 flex items-center justify-between border border-white/10">
              <span className="text-[11px] text-white/70">Starting Premium</span>
              <span className="text-xs font-bold text-white">₹ 600–1,800/mo</span>
            </div>
            <div className="bg-white/10 rounded-xl p-2.5 flex items-center justify-between border border-white/10">
              <span className="text-[11px] text-white/70">Sum Assured</span>
              <span className="text-xs font-bold text-[#FFAA00]">₹ 50L – 10 Cr</span>
            </div>
            <div className="bg-white/10 rounded-xl p-2.5 flex items-center justify-between border border-white/10">
              <span className="text-[11px] text-white/70">Waiting Period</span>
              <span className="text-xs font-bold text-[#2FD08A]">None (Day 1)</span>
            </div>
          </div>
        </div>
      ),
      renderStoryBody: () => (
        <div className="grid grid-cols-2 gap-2 py-2 w-full">
          <div className="bg-white/10 rounded-xl p-2.5 text-left border border-white/10">
            <div className="text-lg font-black text-[#FFAA00] leading-none">₹ 600+</div>
            <div className="text-[10px] font-bold text-white/90 mt-1 truncate">Starting Premium</div>
            <p className="text-[9px] text-white/60 mt-0.5 leading-tight">₹600–1,800/mo based on entry age</p>
          </div>
          <div className="bg-white/10 rounded-xl p-2.5 text-left border border-white/10">
            <div className="text-lg font-black text-[#2FD08A] leading-none">₹ 10 Cr</div>
            <div className="text-[10px] font-bold text-white/90 mt-1 truncate">Max Sum Assured</div>
            <p className="text-[9px] text-white/60 mt-0.5 leading-tight">Flexible ₹50 Lakh to ₹10 Crore</p>
          </div>
          <div className="bg-white/10 rounded-xl p-2.5 text-left border border-white/10">
            <div className="text-lg font-black text-white leading-none">Day 1</div>
            <div className="text-[10px] font-bold text-white/90 mt-1 truncate">Waiting Period</div>
            <p className="text-[9px] text-white/60 mt-0.5 leading-tight">Immediate death benefit coverage</p>
          </div>
          <div className="bg-white/10 rounded-xl p-2.5 text-left border border-white/10">
            <div className="text-lg font-black text-white leading-none">30 Days</div>
            <div className="text-[10px] font-bold text-white/90 mt-1 truncate">Free-Look Period</div>
            <p className="text-[9px] text-white/60 mt-0.5 leading-tight">100% refund guarantee</p>
          </div>
        </div>
      ),
    },
    {
      id: "check-before-you-buy",
      index: 3,
      name: "Check Before You Buy",
      badgeText: "CHECK BEFORE YOU BUY",
      badge: "Card 3 of 6",
      renderBody: () => (
        <div className="flex flex-col items-center justify-center my-auto py-2 w-full px-1 text-center">
          <div className="text-xs font-bold text-[#FFAA00] uppercase tracking-wider mb-2">Notice & Warnings</div>
          <div className="w-full space-y-2">
            <div className="bg-[#FFAA00]/15 border border-[#FFAA00]/30 rounded-xl p-2.5 text-center">
              <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-[#FFAA00]">
                <i className="fa-solid fa-triangle-exclamation text-[10px]" />
                <span>Suicide Exclusion (Year 1)</span>
              </div>
              <p className="text-[10px] text-white/80 mt-1 leading-snug">
                Pays back 80% of premiums paid, or policy surrender value.
              </p>
            </div>
            <div className="bg-white/10 border border-white/10 rounded-xl p-2.5 text-center">
              <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-white">
                <i className="fa-solid fa-circle-info text-[#2FD08A] text-[10px]" />
                <span>Critical Illness Tiers</span>
              </div>
              <p className="text-[10px] text-white/80 mt-1 leading-snug">
                Lists 20 to 60 conditions. Confirm exact rider tier before purchase.
              </p>
            </div>
          </div>
        </div>
      ),
      renderStoryBody: () => (
        <div className="space-y-2.5 py-2 w-full text-left">
          <div className="bg-[#FFAA00]/20 border border-[#FFAA00]/40 rounded-2xl p-3.5">
            <div className="flex items-center gap-2 text-xs font-black text-[#FFAA00]">
              <i className="fa-solid fa-triangle-exclamation text-sm" />
              <span>Suicide Exclusion (Year 1)</span>
            </div>
            <p className="text-xs text-white/90 mt-1 leading-snug">
              Death by suicide in first 12 months pays back 80% of premiums paid or policy surrender value.
            </p>
          </div>
          <div className="bg-white/10 border border-white/15 rounded-2xl p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <i className="fa-solid fa-circle-info text-[#2FD08A] text-sm" />
              <span>Critical Illness Discrepancy</span>
            </div>
            <p className="text-xs text-white/80 mt-1 leading-snug">
              Plan lists 20, 34 and 60 critical illnesses in different filings. Confirm exact rider schedule.
            </p>
          </div>
          <div className="bg-white/10 border border-white/15 rounded-2xl p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <i className="fa-solid fa-clock-rotate-left text-[#FFAA00] text-sm" />
              <span>POS Channel Limitation</span>
            </div>
            <p className="text-xs text-white/80 mt-1 leading-snug">
              Policies bought via POS agents carry a 90-day waiting period on non-accidental claims.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "claims-record",
      index: 4,
      name: "Claims Record",
      badgeText: "CLAIMS RECORD",
      badge: "Card 4 of 6",
      renderBody: () => (
        <div className="flex flex-col items-center justify-center text-center my-auto py-1 w-full">
          <div className="text-base font-extrabold text-white tracking-tight leading-tight">Claims record</div>
          <div className="text-[11px] font-bold text-[#FFAA00] mt-0.5">{providerName.split(" ")[0]} settled</div>

          {/* Centered Circular Donut Gauge */}
          <div className="relative w-28 h-28 flex items-center justify-center my-2">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="39"
                fill="none"
                stroke="#0C2659"
                strokeWidth="10"
              />
              <circle
                cx="50"
                cy="50"
                r="39"
                fill="none"
                stroke="#FF5A0A"
                strokeWidth="10"
                strokeDasharray="245"
                strokeDashoffset="4.7"
                strokeLinecap="round"
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-black text-white tracking-tight leading-none">
                {claimSettlementRatio}
              </span>
              <span className="text-[9px] text-white/70 font-medium mt-1">
                FY 2024-25
              </span>
            </div>
          </div>

          <p className="text-[11px] text-white/80 text-center max-w-[210px] mx-auto font-medium leading-tight">
            of individual death claims, by number
          </p>
        </div>
      ),
      renderStoryBody: () => (
        <div className="flex flex-col items-center justify-center text-center py-3 w-full">
          <div className="relative w-44 h-44 flex items-center justify-center my-2">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="50" fill="none" stroke="#0C2659" strokeWidth="12" />
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke="#FF5A0A"
                strokeWidth="12"
                strokeDasharray="314"
                strokeDashoffset="6"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-black text-white leading-none tracking-tight">
                {claimSettlementRatio}
              </span>
              <span className="text-[11px] text-white/70 font-semibold mt-1">FY 2024-25</span>
            </div>
          </div>
          <div className="text-base font-extrabold text-white mt-2">
            of individual death claims settled
          </div>
          <p className="text-xs text-white/80 mt-1 max-w-[260px] leading-relaxed">
            Fast-track settlement within {turnaroundDays} SLA. 97.80% settled by monetary amount.
          </p>
        </div>
      ),
    },
    {
      id: "news",
      index: 5,
      name: "News Bulletins",
      badgeText: "NEWS",
      badge: "Card 5 of 6",
      renderBody: () => {
        const first = defaultNews[0];
        return (
          <div className="flex flex-col items-center justify-center my-auto py-2 text-center w-full px-1">
            <div className="bg-white/10 rounded-xl p-3 border border-white/10 text-center w-full">
              <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded-full bg-[#FF5A0A] text-[#06132F] inline-block mb-1.5">
                {first?.date || "LATEST"}{first?.source ? ` · ${first.source}` : ""}
              </span>
              <div className="text-xs font-bold text-white leading-snug line-clamp-2">
                {first?.title || `${title} Market & Regulatory Update`}
              </div>
              <p className="text-[10px] text-white/70 mt-1 leading-snug line-clamp-2">
                {first?.desc || "Verified news & regulatory bulletin."}
              </p>
            </div>
          </div>
        );
      },
      renderStoryBody: () => {
        const first = defaultNews[0];
        const second = defaultNews[1];
        return (
          <div className="py-2 w-full text-left space-y-3">
            {first && (
              <div className="bg-gradient-to-br from-[#FF5A0A]/20 to-[#FFAA00]/15 border border-[#FF5A0A]/30 rounded-2xl p-4">
                <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FF5A0A] text-[#06132F]">
                  {first.date}{first.source ? ` · ${first.source}` : ""}
                </span>
                <div className="text-base font-black text-white mt-2 leading-snug line-clamp-2">
                  {first.title}
                </div>
                <p className="text-xs text-white/80 mt-1.5 leading-relaxed line-clamp-2">
                  {first.desc}
                </p>
              </div>
            )}

            {second ? (
              <div className="bg-white/10 border border-white/15 rounded-2xl p-4">
                <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/15 text-white/80">
                  {second.date}{second.source ? ` · ${second.source}` : ""}
                </span>
                <div className="text-sm font-bold text-white mt-1.5 leading-snug line-clamp-2">
                  {second.title}
                </div>
                <p className="text-xs text-white/70 mt-1 leading-relaxed line-clamp-2">
                  {second.desc}
                </p>
              </div>
            ) : (
              <div className="bg-white/10 border border-white/15 rounded-2xl p-4">
                <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/15 text-white/80">
                  IRDAI FILING
                </span>
                <div className="text-sm font-bold text-white mt-1.5 leading-snug">
                  Annual solvency disclosure filed and certified
                </div>
                <p className="text-xs text-white/70 mt-1 leading-relaxed">
                  Insurer maintains solvency ratio of {solvencyRatio}, comfortably clearing the 1.50x floor.
                </p>
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: "rate-it",
      index: 6,
      name: "Rate It",
      badgeText: "RATE IT",
      badge: "Card 6 of 6",
      renderBody: () => (
        <div className="flex flex-col items-center justify-center my-auto py-2 text-center w-full">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#FF5A0A]/20 border-2 border-[#FF5A0A] flex items-center justify-center text-[#FF5A0A] text-2xl mb-2.5 shadow-lg shadow-[#FF5A0A]/10">
            <i className="fa-solid fa-star" />
          </div>
          <div className="text-base font-extrabold text-white">One swift gesture</div>
          <p className="text-xs text-white/80 mt-1.5 max-w-[220px] mx-auto leading-relaxed">
            Drag from Angry Star to Recommend. Instant consensus ledger lock in 7s.
          </p>
        </div>
      ),
      renderStoryBody: () => (
        <div className="flex flex-col items-center justify-center text-center py-4 w-full">
          <div className="w-20 h-20 mx-auto rounded-full bg-[#FF5A0A]/25 border-4 border-[#FF5A0A] flex items-center justify-center text-[#FF5A0A] text-3xl mb-3 shadow-xl shadow-[#FF5A0A]/25 animate-pulse">
            <i className="fa-solid fa-star" />
          </div>
          <div className="text-2xl font-black text-white tracking-tight">One swift gesture</div>
          <p className="text-xs text-white/80 mt-2 max-w-[280px] leading-relaxed">
            Drag from Angry Star to Recommend. Instant consensus ledger lock in 7 seconds.
          </p>

          <div className="w-full mt-4 p-3 rounded-2xl bg-white/10 border border-white/15">
            <div className="h-2.5 w-full rounded-full bg-gradient-to-r from-[#F12A0A] via-[#FFAA00] to-[#0A8754]" />
            <div className="flex justify-between text-[10px] font-bold text-white/70 mt-1.5">
              <span>Angry Star</span>
              <span>Mixed</span>
              <span>Recommend</span>
            </div>
          </div>
        </div>
      ),
    },
  ];

  // Autoplay and segmented progress timer for Story Viewer (6000ms duration per story card)
  useEffect(() => {
    if (!isPlaying || isHolding) return;
    if (!fullScreenModal && isHovered) return;

    const intervalMs = 50;
    const step = (intervalMs / 6000) * 100;
    const timer = setInterval(() => {
      setStoryProgress((prev) => {
        if (prev + step >= 100) {
          setActiveCard((curr) => {
            const next = (curr + 1) % 6;
            playBeep(440 + next * 35);
            return next;
          });
          return 0;
        }
        return prev + step;
      });
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isPlaying, isHolding, isHovered, fullScreenModal, isMuted]);

  // Keyboard controls while story viewer is open
  useEffect(() => {
    if (!fullScreenModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFullScreenModal(false);
      } else if (e.key === "ArrowRight") {
        setActiveCard((c) => (c < 5 ? c + 1 : 0));
        setStoryProgress(0);
        playBeep(480);
      } else if (e.key === "ArrowLeft") {
        setActiveCard((c) => (c > 0 ? c - 1 : 5));
        setStoryProgress(0);
        playBeep(480);
      } else if (e.key === " ") {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [fullScreenModal]);

  const scrollToSection = (id: string, cardIndex?: number) => {
    setActiveNavTab(id);
    if (typeof cardIndex === "number") {
      setActiveCard(cardIndex);
      playBeep(520);
    }
    if (id === "rate-it") {
      setShowRateSection(true);
      requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const openStory = (cardIndex: number = 0) => {
    setActiveCard(cardIndex);
    setStoryProgress(0);
    setIsPlaying(true);
    setIsHolding(false);
    setFullScreenModal(true);
    playBeep(480);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    touchStartY.current = e.clientY;
    holdTimerRef.current = setTimeout(() => {
      setIsHolding(true);
    }, 200);
  };

  const handlePointerUp = (e: React.PointerEvent, action: () => void) => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    const wasHeld = isHolding;
    setIsHolding(false);
    if (e.clientY - touchStartY.current > 80) {
      setFullScreenModal(false);
      return;
    }
    if (!wasHeld) {
      action();
    }
  };

  const handlePointerLeave = () => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setIsHolding(false);
  };

  // Facts data (strip internal knowledge-graph IDs from public facts grid)
  const rawFacts: FactItem[] = facts || [
    { key: "Entry age", val: "18 to 65 years", citation: "1" },
    { key: "Maximum maturity age", val: "85 years", citation: "1" },
    { key: "Claim settlement ratio", val: `${claimSettlementRatio} (FY 2024-25)`, citation: "2" },
    { key: "IRDAI Solvency ratio", val: `${solvencyRatio} (min: 1.50x floor)`, citation: "2" },
    { key: "Medical checkup", val: "Tele-underwriting up to ₹ 1.5 Cr; physical above", citation: "1" },
    { key: "Grace period", val: "30 days annual/half-yearly; 15 days monthly", citation: "1" },
    { key: "Free look period", val: "30 days from policy receipt date", citation: "1" },
    { key: "Rider availability", val: "Comprehensive critical illness & accidental disability", citation: "1" },
  ];
  const defaultFacts: FactItem[] = rawFacts.filter((f) => !/wikidata/i.test(f.key));

  // Warning items
  const defaultWarnings: WarningItem[] = warnings || [
    {
      text: "The plan page lists 20, 34 and 60 critical illnesses in different places. Ask which list your option covers, and find it in the policy wording.",
      citation: "1",
    },
    {
      text: "Death by suicide in the first 12 months pays back 80% of premiums paid, or the policy's surrender value if that is higher.",
      citation: "1",
    },
    {
      text: "Bought through a POS agent? No death benefit in the first 90 days, except after an accident. Premiums are refunded.",
      citation: "1",
    },
  ];

  // News items
  const defaultNews: NewsItem[] =
    newsList && newsList.length > 0
      ? newsList
      : [
          {
            date: "22 SEP 2025",
            title: "No GST on individual life & health insurance premiums",
            desc: "Since 22 September 2025, premiums on individual life and health insurance carry 0% GST (down from 18%).",
            citation: "1",
          },
          {
            date: "STATUTORY",
            title: `${title} Regulatory & Claim Audit Active`,
            desc: `Live TrustValue monitoring is active for ${title} across IRDAI filings, customer ratings, and regional branch telemetry.`,
            citation: "2",
          },
        ];

  // Audited Products & Plans carousel component
  const productsSection = products && products.length > 0 ? (
    <section id="brand-products" className="py-3.5 sm:py-4 scroll-mt-20 border-b border-[#DCE2EB]">
      <div className="flex items-center justify-between gap-3 mb-2.5 flex-wrap">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#FF5A0A] uppercase tracking-wider mb-0.5">
            <i className="fa-solid fa-layer-group text-[10px]" />
            <span>Audited Brand Offerings &bull; Direct Redirection</span>
          </div>
          <h2 className="brand-h2 font-extrabold text-[#071B46] tracking-tight leading-tight">
            {entityType === "brand" ? `Products & Plans from ${providerName}` : `Other Products & Plans from ${providerName}`} ({products.length})
          </h2>
          <p className="text-[11px] text-[#667085] mt-0.5">
            {entityType === "brand"
              ? "Explore verified policies, accounts, and audited product contracts. Click any card to inspect its full plan details."
              : `Explore other verified policies and accounts from ${providerName}. Click any card to inspect its full plan details.`}
          </p>
        </div>

        {/* Left / Right Carousel Buttons */}
        {products.length > 3 && (
          <div className="flex items-center gap-1.5 ml-auto">
            <button
              type="button"
              onClick={() => scrollProducts("left")}
              className="w-7 h-7 rounded-full border border-[#DCE2EB] bg-white text-[#071B46] hover:bg-[#F2F4F7] hover:border-[#98A2B3] flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-95"
              aria-label="Scroll left"
            >
              <i className="fa-solid fa-chevron-left text-[11px]" />
            </button>
            <button
              type="button"
              onClick={() => scrollProducts("right")}
              className="w-7 h-7 rounded-full border border-[#DCE2EB] bg-white text-[#071B46] hover:bg-[#F2F4F7] hover:border-[#98A2B3] flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-95"
              aria-label="Scroll right"
            >
              <i className="fa-solid fa-chevron-right text-[11px]" />
            </button>
          </div>
        )}
      </div>

      {/* Horizontal Scrollable Container (compact, small, and spacious - scrolls after 3 cards) */}
      <div
        ref={productsScrollRef}
        className="flex gap-3 overflow-x-auto pb-3 pt-1 scroll-smooth snap-x snap-mandatory"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "#DCE2EB transparent",
        }}
      >
        {products.map((prod) => (
          <Link
            key={prod.slug}
            href={prod.href}
            className="flex-shrink-0 w-[260px] sm:w-[280px] rounded-2xl border border-[#DCE2EB] bg-white p-3.5 sm:p-4 shadow-2xs hover:shadow-md hover:border-[#FF5A0A] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group flex flex-col justify-between snap-start text-left no-underline"
          >
            <div>
              {/* Top Row: Category tag and redirect arrow */}
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[9px] font-black uppercase tracking-wider text-[#FF5A0A] bg-[#FFF4ED] px-2 py-0.5 rounded-full border border-[#FFD8C2]">
                  {prod.categoryName || "Audited Plan"}
                </span>
                <span className="w-6 h-6 rounded-full bg-[#F4F7FB] text-[#46526B] group-hover:bg-[#FF5A0A] group-hover:text-white flex items-center justify-center transition-all duration-200 group-hover:scale-105 shadow-2xs flex-shrink-0">
                  <i className="fa-solid fa-arrow-right text-[10px]" />
                </span>
              </div>

              {/* Product Title */}
              <h3 className="font-extrabold text-sm text-[#071B46] group-hover:text-[#FF5A0A] transition-colors leading-snug line-clamp-1 mt-1">
                {prod.name}
              </h3>

              {/* Summary */}
              {prod.summary && (
                <p className="text-[11px] text-[#667085] mt-1 line-clamp-2 leading-relaxed">
                  {prod.summary}
                </p>
              )}

              {/* Key Metrics / Structured Specs Box */}
              {prod.metrics && prod.metrics.length > 0 && (
                <div className="mt-2.5 pt-2 border-t border-[#F1F4F9]">
                  <div className="bg-[#FAFBFD] rounded-xl border border-[#EEF2F7] p-2 space-y-1">
                    {prod.metrics.map((m, mIdx) => (
                      <div
                        key={mIdx}
                        className="flex items-center justify-between text-[11px] gap-2"
                      >
                        <span className="text-[#667085] font-medium capitalize flex-shrink-0">{m.label}:</span>
                        <strong className="text-[#071B46] font-bold text-right truncate">{m.value}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Card Footer: Verified status and CTA */}
            <div className="mt-3 pt-2 border-t border-[#F1F4F9] flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1 text-[#0A8754] font-bold text-[10px]">
                <i className="fa-solid fa-circle-check text-[10px]" />
                <span>Audited Plan</span>
              </span>
              <span className="text-[#FF5A0A] font-extrabold text-[11px] inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                <span>View plan</span>
                <i className="fa-solid fa-chevron-right text-[9px]" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  ) : null;

  return (
    <div className="brand-layout w-full bg-[#FAFBFD] text-[#06132F] py-3 sm:py-5">
      {/* Toast Notification */}
      {shareToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#071B46] text-white px-4 py-2.5 rounded-xl shadow-2xl border border-white/20 flex items-center gap-2.5 animate-bounce text-xs">
          <i className="fa-solid fa-circle-check text-[#2FD08A]" />
          <span className="font-semibold">{shareToast}</span>
        </div>
      )}

      {/* Main Container Aligned with termsAndcondition .wrap (max-width: 1200px, gutter: 16px) */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
          
          {/* ========================================================= */}
          {/* LEFT SIDEBAR: Plan Summary touches the line below (~500px) */}
          {/* ========================================================= */}
          <aside className="w-full lg:w-[320px] xl:w-[340px] flex-shrink-0 lg:sticky lg:top-[76px] z-20">
            {/* Header */}
            <div className="pb-1">
              <h2
                className="brand-h2 font-extrabold text-[#071B46] tracking-tight leading-tight"
                
              >
                Plan summary
              </h2>
            </div>
            <p className="text-[11px] text-[#667085] font-medium">
              6 cards, about 36 seconds
            </p>

            {/* Summary Story Card (Exact Image 2 UI) */}
            <div
              className="brand-summary-card mt-2 relative rounded-[22px] p-3.5 shadow-2xl flex flex-col justify-between overflow-hidden border border-white/15 transition-all duration-300"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              {/* 1. Segmented Progress Bar (6 segments) */}
              <div className="flex gap-1 mb-2.5 relative z-10 px-0.5 w-full">
                {storyCards.map((card, idx) => (
                  <button
                    key={card.index}
                    type="button"
                    onClick={() => {
                      setActiveCard(idx);
                      setStoryProgress(0);
                      playBeep(480 + idx * 30);
                    }}
                    className="flex-1 h-1 rounded-full overflow-hidden bg-white/25 transition-all cursor-pointer relative"
                    style={{ minWidth: 0, padding: 0, border: "none" }}
                    title={`Card ${idx + 1}: ${card.name}`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-150 ${
                        idx < activeCard
                          ? "bg-white w-full"
                          : idx === activeCard
                          ? "bg-white"
                          : "w-0"
                      }`}
                      style={idx === activeCard ? { width: `${storyProgress}%` } : undefined}
                    />
                  </button>
                ))}
              </div>

              {/* 2. Top Header Bar (Avatar, TrustValue, Subtitle, Controls) */}
              <div className="flex items-center justify-between relative z-10 px-0.5">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center flex-shrink-0 shadow-sm border border-white/20">
                    <i className="fa-solid fa-shield-halved text-[#071B46] text-sm" />
                  </div>
                  <div className="min-w-0 text-left">
                    <div className="font-extrabold text-xs text-white leading-tight">
                      TrustValue
                    </div>
                    <div className="text-[10px] text-white/70 truncate">
                      {storyCards[activeCard].badge} · {title}
                    </div>
                  </div>
                </div>

                {/* Header Action Buttons (Pause & Fullscreen) */}
                <div className="flex items-center gap-1.5 text-white">
                  <button
                    type="button"
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer"
                    title={isPlaying ? "Pause autoplay" : "Resume autoplay"}
                  >
                    <i className={`fa-solid ${isPlaying ? "fa-pause" : "fa-play"} text-[10px]`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFullScreenModal(true)}
                    className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer"
                    title="Open full size"
                  >
                    <i className="fa-solid fa-expand text-[10px] text-white/90" />
                  </button>
                </div>
              </div>

              {/* 3. Center Content Area */}
              <div className="flex-1 flex flex-col justify-center items-center my-auto relative z-10 w-full px-0.5 text-center py-2">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/10 text-[#FFAA00] text-[9px] font-black uppercase tracking-wider mb-1.5 border border-white/15">
                  {storyCards[activeCard].badgeText}
                </span>
                <div className="w-full">
                  {storyCards[activeCard].renderStoryBody()}
                </div>
              </div>

              {/* 4. Inside Source & TrustValue Footer */}
              <div className="relative z-10 px-1 py-1.5 text-[10px] text-white/50 border-t border-white/10 flex items-center justify-between">
                <span className="truncate max-w-[190px]">
                  {"source" in storyCards[activeCard]
                    ? (storyCards[activeCard] as { source?: string }).source || "Source: Regulatory public records"
                    : "Source: Regulatory public records"}
                </span>
                <span className="font-bold text-white/70 tracking-tight">trustvalue.ai</span>
              </div>

              {/* 5. Bottom Action: Rate it in 7 seconds (No Make this card button) */}
              <div className="pt-2 relative z-10">
                <button
                  type="button"
                  onClick={() => scrollToSection("rate-it")}
                  className="btn btn--signal w-full h-10 rounded-full font-extrabold text-xs tracking-tight flex items-center justify-center gap-1.5 shadow-lg shadow-[#FF5A0A]/25 hover:scale-[1.01] active:scale-[0.99] transition cursor-pointer"
                >
                  <span>Rate it in 7 seconds</span>
                </button>
              </div>
            </div>

            {/* Explanatory Caption below phone */}
            <div className="mt-2 px-0.5">
              <button
                type="button"
                onClick={() => setFullScreenModal(true)}
                className="w-full flex items-center justify-center gap-1.5 text-xs font-bold text-[#071B46] hover:text-[#FF5A0A] py-0.5 cursor-pointer transition group"
              >
                <i className="fa-solid fa-expand text-[11px] group-hover:scale-110 transition-transform" />
                <span>Click the card to open full size</span>
              </button>
            </div>
          </aside>

          {/* ========================================================= */}
          {/* RIGHT MAIN CONTENT: In-depth Plan Overview              */}
          {/* ========================================================= */}
          <main className="w-full lg:flex-1 min-w-0">
            
            {/* Top Meta Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#DCE2EB]">
              <div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#FFF4ED] text-[#FF5A0A] border border-[#FFD8C2]">
                  {categoryName}
                </span>
                <h1
                  className="brand-h1 font-extrabold text-[#071B46] tracking-tight leading-tight mt-1.5"
                  
                >
                  {title}
                </h1>
                <p className="text-xs sm:text-sm text-[#46526B] mt-1 max-w-2xl leading-relaxed">
                  {summary}
                </p>
              </div>

              {/* Action Buttons: Share & Rate it (Home Page Design System) */}
              <div className="flex items-center gap-2 self-start sm:self-center flex-shrink-0">
                <button
                  type="button"
                  onClick={() => openStory(0)}
                  className="btn btn--quiet btn--sm h-9 min-h-[38px] px-3.5 text-xs inline-flex items-center gap-1.5 font-bold cursor-pointer"
                  title="Share this plan"
                >
                  <i className="fa-solid fa-arrow-up-from-bracket text-[11px]" />
                  <span>Share</span>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection("rate-it")}
                  className="btn btn--signal btn--sm h-9 min-h-[38px] px-3.5 text-xs inline-flex items-center gap-1.5 font-bold cursor-pointer"
                  title="Rate this plan"
                >
                  <i className="fa-solid fa-star text-[11px]" />
                  <span>Rate it</span>
                </button>
              </div>
            </div>

            {/* Provider Entity Row (Left: Provider Identity · Right: Stored Google Maps Rating Box) */}
            <div className="flex items-center justify-between flex-wrap gap-3 py-1.5 sm:py-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-[#EEF2F7] border border-[#DCE2EB] text-[#071B46] font-black text-xs flex items-center justify-center flex-shrink-0">
                  {providerName.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <Link
                    href={`/${sectorSlug}/brands/${providerSlug}`}
                    className="text-xs sm:text-sm font-extrabold text-[#071B46] hover:text-[#FF5A0A] transition inline-flex items-center gap-1.5"
                  >
                    <span>{providerName}</span>
                    <i className="fa-solid fa-circle-check text-[#0A8754] text-[11px]" />
                  </Link>
                  <div className="text-[10px] text-[#667085]">
                    Audited IRDAI Insurer • Verified Public Records FY 2024-25
                  </div>
                </div>
              </div>

              <GoogleRatingBadge
                rating={liveGoogleRating}
                ratingCount={liveGoogleCount}
                headBranchRating={liveHeadBranchRating}
                headBranchReviewCount={liveHeadBranchCount}
                localRating={liveLocalRating}
                localReviewCount={liveLocalCount}
                branchCount={liveGoogleBranches}
                isThinSample={liveGoogleThin}
                mapsUri={liveGoogleUri}
                displayName={liveGoogleDisplayName}
                formattedAddress={liveGoogleAddress}
                scope={liveGoogleScope}
                branchLabel={liveGoogleBranchLabel}
                providerName={providerName}
              />
            </div>



            {/* ========================================================= */}
            {/* Section 1: Standing: score and rating (20px Header)      */}
            {/* ========================================================= */}
            <section id="standing" className="py-3.5 sm:py-4 scroll-mt-20 border-b border-[#DCE2EB]">
              <div className="flex items-center flex-wrap gap-2 mb-2">
                <h2
                  className="brand-h2 font-extrabold text-[#071B46] tracking-tight leading-tight"
                  
                >
                  Standing: score and rating
                </h2>
              </div>

              {/* 3 Column Score Card Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {/* Yellow Container Card: Light highlight & glowing border */}
                <div className="rounded-xl p-3 sm:p-3.5 border-2 border-[#FFAA00]/50 bg-gradient-to-br from-[#FFF9EE] via-[#FFF5E4] to-[#FFF1D7] shadow-sm relative overflow-hidden">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-extrabold text-[#5E4100] uppercase tracking-wider">
                      TrustValue Score
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#5E4100]/10 text-[#5E4100] text-[9px] font-extrabold uppercase tracking-wider">
                      Verified
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-2xl sm:text-3xl font-extrabold text-[#071B46] tracking-tight">{liveTrustScore}</span>
                    <span className="text-xs font-bold text-[#0A8754]">/ 100</span>
                  </div>
                  <p className="text-[11px] text-[#5E4100] mt-1.5 leading-snug font-medium">
                    {liveTrustScore >= 75
                      ? "High consumer trust backed by verified customer experiences."
                      : liveTrustScore >= 60
                        ? "Trusted standing backed by verified customer & public signals."
                        : liveTrustScore >= 45
                          ? "Moderate standing reflecting mixed verified customer feedback."
                          : liveGoogleCount === 0 && liveTvCount === 0
                            ? "Starting baseline; moves as verified customer ratings arrive."
                            : "Watch closely; recent verified feedback indicates service friction."}
                  </p>
                  <div className="mt-2 pt-1.5 border-t border-[#FFAA00]/30 text-[10.5px] font-bold text-[#7A5200]">
                    {liveGoogleCount > 0 && liveTvCount > 0
                      ? `${liveGoogleCount.toLocaleString("en-IN")} Google ratings${liveGoogleBranches > 1 ? ` (${liveGoogleBranches} branches)` : ""} · ${liveTvCount} TrustValue`
                      : liveGoogleCount > 0
                        ? `Based on ${liveGoogleCount.toLocaleString("en-IN")} Google ratings${liveGoogleBranches > 1 ? ` across ${liveGoogleBranches} branches` : ""}`
                        : liveTvCount > 0
                          ? `Based on ${liveTvCount} TrustValue ${liveTvCount === 1 ? "rating" : "ratings"}`
                          : "0 ratings yet · Average baseline (40/100)"}
                  </div>
                </div>

                <div className="bg-white rounded-xl p-3 sm:p-3.5 border border-[#DCE2EB] shadow-sm">
                  <div className="text-[10px] font-bold text-[#667085] uppercase tracking-wider">
                    IRDAI Solvency
                  </div>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-2xl sm:text-3xl font-extrabold text-[#071B46] tracking-tight">{solvencyRatio}</span>
                    <span className="text-[11px] font-bold text-[#0A8754]">Buffer safe</span>
                  </div>
                  <p className="text-[11px] text-[#46526B] mt-1.5 leading-snug">
                    Comfortably above 1.50x statutory floor to meet claim liabilities.
                  </p>
                </div>

                <div className="bg-white rounded-xl p-3 sm:p-3.5 border border-[#DCE2EB] shadow-sm">
                  <div className="text-[10px] font-bold text-[#667085] uppercase tracking-wider">
                    Claim Speed
                  </div>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-2xl sm:text-3xl font-extrabold text-[#071B46] tracking-tight">{turnaroundDays}</span>
                    <span className="text-[11px] font-bold text-[#071B46]">Average SLA</span>
                  </div>
                  <p className="text-[11px] text-[#46526B] mt-1.5 leading-snug">
                    Average processing time for clean claims intimation to payout.
                  </p>
                </div>
              </div>
            </section>

            {/* ========================================================= */}
            {/* Section 2: Rate it (20px Header)                         */}
            {/* ========================================================= */}
            <section
              id="rate-it"
              aria-hidden={!showRateSection}
              className={
                showRateSection
                  ? "py-3.5 sm:py-4 scroll-mt-20 border-b border-[#DCE2EB]"
                  : "hidden"
              }
            >
              <TrustScoreWidget
                entitySlug={entitySlug || (entityType === "brand" ? providerSlug : `${providerSlug}-${title}`)}
                entityName={entityType === "brand" ? providerName : title}
                entityLevel={entityType === "brand" ? "BRAND" : "PRODUCT"}
                industry={sectorSlug}
                parentSlug={entityType !== "brand" ? providerSlug : undefined}
                parentName={entityType !== "brand" ? providerName : undefined}
                hqHint={hqHint}
                fallbackScore={trustScore}
                title={`Rate & Review ${entityType === "brand" ? providerName : title}`}
                onScoreUpdate={(nextScore, meta) => {
                  setLiveTrustScore(nextScore);
                  if (meta) {
                    if (meta.googleRating !== undefined) setLiveGoogleRating(meta.googleRating ?? null);
                    if (typeof meta.googleRatingCount === "number") setLiveGoogleCount(meta.googleRatingCount);
                    if (meta.googleHeadBranchRating !== undefined) {
                      setLiveHeadBranchRating(meta.googleHeadBranchRating ?? null);
                    }
                    if (typeof meta.googleHeadBranchReviewCount === "number") {
                      setLiveHeadBranchCount(meta.googleHeadBranchReviewCount);
                    }
                    if (meta.googleLocalRating !== undefined) setLiveLocalRating(meta.googleLocalRating ?? null);
                    if (typeof meta.googleLocalReviewCount === "number") {
                      setLiveLocalCount(meta.googleLocalReviewCount);
                    }
                    if (typeof meta.googleBranchCount === "number") setLiveGoogleBranches(meta.googleBranchCount);
                    if (typeof meta.googleIsThinSample === "boolean") setLiveGoogleThin(meta.googleIsThinSample);
                    if (meta.googleMapsUri !== undefined) setLiveGoogleUri(meta.googleMapsUri ?? null);
                    if (meta.googleDisplayName !== undefined) setLiveGoogleDisplayName(meta.googleDisplayName ?? null);
                    if (meta.googleFormattedAddress !== undefined) setLiveGoogleAddress(meta.googleFormattedAddress ?? null);
                    if (meta.googleScope !== undefined) setLiveGoogleScope(meta.googleScope ?? null);
                    if (meta.googleBranchLabel !== undefined) setLiveGoogleBranchLabel(meta.googleBranchLabel ?? null);
                    if (typeof meta.trustValueReviewCount === "number") setLiveTvCount(meta.trustValueReviewCount);
                  }
                }}
              />
            </section>

            {/* ========================================================= */}
            {/* Section 3: About (300-400w + Read more / Read less)      */}
            {/* ========================================================= */}
            <section id="about" className="py-3.5 sm:py-4 scroll-mt-20 border-b border-[#DCE2EB]">
              <h2
                className="brand-h2 font-extrabold text-[#071B46] tracking-tight leading-tight mb-1.5"
              >
                {entityType === "brand" ? `About ${providerName || title}` : "About this plan"}
              </h2>

              {(() => {
                const resolvedParas =
                  aboutContent && aboutContent.length > 0
                    ? aboutContent
                    : entityType === "brand"
                      ? [
                          summary ||
                            `${providerName || title} is evaluated on TrustValue for policy transparency, operational responsiveness, and verified customer outcomes.`,
                          `Starting from a neutral 40/100 baseline, its TrustScore combines real customer ratings, multi-branch 100 km Google Maps signals, and regulatory filings—with zero sponsorships or paid influence.`,
                        ]
                      : [
                          `${title} is a non-linked, non-participating pure risk individual life insurance plan providing direct financial indemnity to nominees in the event of an untimely demise during the active policy term.`,
                          `Unlike endowment policies that mix insurance with sub-par market investments, pure term covers offer the highest sum assured per rupee of premium paid. Claims are paid directly to verified nominees within IRDAI turnaround guidelines.`,
                        ];

                const totalWords = resolvedParas.join(" ").trim().split(/\s+/).filter(Boolean).length;
                const isLongAbout = resolvedParas.length > 1 && totalWords > 115;
                const visibleParas = isLongAbout && !aboutExpanded ? resolvedParas.slice(0, 1) : resolvedParas;

                return (
                  <div className="text-[#46526B] text-xs sm:text-sm leading-relaxed space-y-2.5">
                    {visibleParas.map((para, i) => {
                      const isTail = i === visibleParas.length - 1;
                      return (
                        <p key={i}>
                          {para}
                          {isLongAbout && isTail && (
                            <>
                              {" "}
                              <button
                                type="button"
                                onClick={() => setAboutExpanded((prev) => !prev)}
                                style={{
                                  display: "inline",
                                  padding: 0,
                                  margin: 0,
                                  border: 0,
                                  backgroundColor: "transparent",
                                  color: "#FF5A0A",
                                  fontWeight: 700,
                                  fontSize: "inherit",
                                  lineHeight: "inherit",
                                  cursor: "pointer",
                                  textDecoration: "underline",
                                  textUnderlineOffset: "3px",
                                }}
                              >
                                {aboutExpanded ? "Read less" : "... Read more"}
                              </button>
                            </>
                          )}
                        </p>
                      );
                    })}
                  </div>
                );
              })()}
            </section>

            {/* ========================================================= */}
            {/* Section 4: The facts (20px Header)                       */}
            {/* ========================================================= */}
            <section id="the-facts" className="py-3.5 sm:py-4 scroll-mt-20 border-b border-[#DCE2EB]">
              <div className="flex items-center flex-wrap gap-2 mb-1">
                <h2
                  className="brand-h2 font-extrabold text-[#071B46] tracking-tight leading-tight"
                >
                  The facts
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E4F4EC] text-[#075E3B] border border-[#B9E6CF] inline-flex items-center gap-1">
                  <i className="fa-solid fa-shield-halved text-[9px]" />
                  <span>{sectorSlug === "insurance" ? "Audited Filings" : "Verified Records"}</span>
                </span>
              </div>
              <p className="text-[11px] text-[#667085] mb-3 leading-snug">
                {sectorSlug === "insurance"
                  ? "From the insurer's own regulatory filings. Each fact names its source."
                  : "From official corporate disclosures & regulatory registries. No commissions or sponsor markups."}
              </p>

              {/* Balanced Modern Facts Grid Matrix */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {defaultFacts.map((f, i) => {
                  const isUrl = typeof f.val === "string" && (f.val.startsWith("http://") || f.val.startsWith("https://"));
                  const displayVal = isUrl ? f.val.replace(/^https?:\/\//, "").replace(/\/$/, "") : f.val;
                  const isOddLast = defaultFacts.length % 2 !== 0 && i === defaultFacts.length - 1;

                  return (
                    <div
                      key={i}
                      className={`bg-white rounded-xl border border-[#DCE2EB] p-3 px-3.5 flex items-center justify-between gap-3 shadow-2xs hover:border-[#CBD5E1] transition-colors ${
                        isOddLast ? "sm:col-span-2" : ""
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#667085] block truncate">
                          {f.key}
                        </span>
                        <div className="text-xs sm:text-[13px] font-extrabold text-[#071B46] mt-0.5 truncate">
                          {isUrl ? (
                            <a
                              href={f.val}
                              target="_blank"
                              rel="nofollow noopener noreferrer"
                              className="text-[#071B46] hover:text-[#FF5A0A] inline-flex items-center gap-1.5 transition-colors underline-offset-2 hover:underline"
                            >
                              <span>{displayVal}</span>
                              <i className="fa-solid fa-arrow-up-right-from-square text-[10px] text-[#FF5A0A]" />
                            </a>
                          ) : (
                            <span>{f.val}</span>
                          )}
                        </div>
                      </div>

                      {f.citation && (
                        <span
                          title={`Regulatory filing source [${f.citation}]`}
                          className="flex-shrink-0 text-[10px] font-bold font-mono px-2 py-0.5 rounded-md bg-[#F4F6F9] text-[#46526B] border border-[#E2E8F0]"
                        >
                          [{f.citation}]
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* ========================================================= */}
            {/* Section: Audited Products & Plans (Brand view: below Facts)*/}
            {/* ========================================================= */}
            {entityType === "brand" && productsSection}

            {/* ========================================================= */}
            {/* Section 5: Check before you buy (20px Header)            */}
            {/* ========================================================= */}
            <section id="check-before-you-buy" className="py-3.5 sm:py-4 scroll-mt-20 border-b border-[#DCE2EB]">
              <div className="flex items-center flex-wrap gap-2 mb-2">
                <h2
                  className="brand-h2 font-extrabold text-[#071B46] tracking-tight leading-tight"
                  
                >
                  Check before you buy
                </h2>
              </div>

              {/* 3 Warning Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {defaultWarnings.map((w, idx) => (
                  <div
                    key={idx}
                    className="bg-[#FFFBEB] border border-[#FDE68A] hover:border-[#F59E0B] rounded-xl p-3 shadow-sm transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-6 h-6 rounded-full bg-[#FEF3C7] text-[#D97706] flex items-center justify-center text-xs mb-1.5">
                        <i className="fa-solid fa-triangle-exclamation" />
                      </div>
                      <p className="text-xs text-[#071B46] leading-relaxed font-medium">
                        {w.text}
                      </p>
                    </div>
                    {w.citation && (
                      <div className="text-[10px] text-[#667085] font-semibold mt-2 text-right">
                        Policy filing [{w.citation}]
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* ========================================================= */}
            {/* Section 6: Claims record (20px Header)                   */}
            {/* ========================================================= */}
            <section id="claims-record" className="py-3.5 sm:py-4 scroll-mt-20 border-b border-[#DCE2EB]">
              <div className="flex items-center flex-wrap gap-2 mb-2">
                <h2
                  className="brand-h2 font-extrabold text-[#071B46] tracking-tight leading-tight"
                  
                >
                  Claims record
                </h2>
              </div>

              {/* 3 Claims Record Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="bg-white rounded-xl p-3 sm:p-3.5 border border-[#DCE2EB] shadow-sm">
                  <div className="text-[10px] font-bold text-[#667085] uppercase tracking-wider">
                    Settled by Number
                  </div>
                  <div className="text-2xl font-extrabold text-[#071B46] mt-1">
                    {claimSettlementRatio}
                  </div>
                  <p className="text-[11px] text-[#46526B] mt-1 leading-snug">
                    Share of individual death claims settled in FY 2024-25.
                  </p>
                </div>

                <div className="bg-white rounded-xl p-3.5 border border-[#DCE2EB] shadow-sm">
                  <div className="text-[10px] font-bold text-[#667085] uppercase tracking-wider">
                    Settled by Amount
                  </div>
                  <div className="text-2xl font-extrabold text-[#071B46] mt-1">
                    97.80%
                  </div>
                  <p className="text-[11px] text-[#46526B] mt-1 leading-snug">
                    Rupee value of claims disbursed vs. total requested.
                  </p>
                </div>

                <div className="bg-white rounded-xl p-3.5 border border-[#DCE2EB] shadow-sm">
                  <div className="text-[10px] font-bold text-[#667085] uppercase tracking-wider">
                    Repudiated Claims
                  </div>
                  <div className="text-2xl font-extrabold text-[#F12A0A] mt-1">
                    1.12%
                  </div>
                  <p className="text-[11px] text-[#46526B] mt-1 leading-snug">
                    Claims rejected due to fraud or non-disclosure of history.
                  </p>
                </div>
              </div>
            </section>

            {/* ========================================================= */}
            {/* Section 7: News & Bulletins (20px Header)                */}
            {/* ========================================================= */}
            <section id="news" className="py-3.5 sm:py-4 scroll-mt-20 border-b border-[#DCE2EB]">
              <div className="flex items-center flex-wrap gap-2 mb-2">
                <h2
                  className="brand-h2 font-extrabold text-[#071B46] tracking-tight leading-tight"
                  
                >
                  News & Bulletins
                </h2>
              </div>

              <div
                data-lenis-prevent={defaultNews.length > 3 ? true : undefined}
                data-lenis-prevent-wheel={defaultNews.length > 3 ? true : undefined}
                data-lenis-prevent-touch={defaultNews.length > 3 ? true : undefined}
                className={`space-y-2.5 ${
                  defaultNews.length > 3 ? "max-h-[330px] overflow-y-auto tv-hide-scrollbar overscroll-contain" : ""
                }`}
              >
                {defaultNews.map((n, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-[#DCE2EB] hover:border-[#CBD5E1] rounded-xl p-3 sm:p-3.5 shadow-sm hover:shadow-md transition-all"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EEF2F7] text-[#334155]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A0A]" aria-hidden="true" />
                        {n.date}
                      </span>
                      {n.source && (
                        <span className="text-[10px] font-semibold text-[#64748B]">
                          {n.source}
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-extrabold text-[#071B46] mt-1.5 leading-snug">
                      {n.title}
                    </div>
                    {!n.source && (
                      <p className="text-xs text-[#46526B] mt-0.5 leading-snug">
                        {n.desc}
                        {n.citation && <sup className="text-[9px] font-bold ml-0.5">[{n.citation}]</sup>}
                      </p>
                    )}
                    {n.url && (
                      <a
                        href={n.url}
                        target="_blank"
                        rel="nofollow noindex noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold hover:underline mt-1.5"
                        style={{ color: "#2563EB" }}
                      >
                        <span>{n.source ? `Read on ${n.source}` : "Read source"}</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </section>


            {/* ========================================================= */}
            {/* Section: Audited Products & Plans (Product/Plan: above FAQ)*/}
            {/* ========================================================= */}
            {entityType !== "brand" && productsSection}

            {/* ========================================================= */}
            {/* Section: Dynamic Head-to-Head Compare Matrix (Above FAQ)  */}
            {/* ========================================================= */}
            <CompareSection
              sectorSlug={sectorSlug}
              entityType={entityType}
              currentSlug={entityType === "brand" ? (providerSlug || "brand") : (categorySlug.split("/").pop() || "plan")}
              currentName={title}
              categorySlug={categorySlug}
              categoryName={categoryName}
              providerSlug={providerSlug}
              providerName={providerName}
              crossBrandPeers={comparePeers}
              sameBrandPeers={sameBrandComparePeers}
              allEligibleOptions={allCompareOptions}
            />

          </main>
        </div>

        {/* ========================================================= */}
        {/* SECTION: FREQUENTLY ASKED QUESTIONS (At End, Spacious & Modern) */}
        {/* Placed at the end of the page outside the 2-column sidebar */}
        {/* Perfectly aligned with the page layout: Left 320/340px, Right flex-1 */}
        {/* ========================================================= */}
        <section id="questions" className="mt-12 sm:mt-16 pt-10 sm:pt-12 border-t border-[#DCE2EB] scroll-mt-20 pb-12">
          <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
            
            {/* Left Column: Perfectly aligns with Left Sidebar (320px / 340px) */}
            <div className="w-full lg:w-[320px] xl:w-[340px] flex-shrink-0">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#FFF4ED] text-[#FF5A0A] border border-[#FFD8C2] mb-2.5 shadow-2xs">
                <i className="fa-solid fa-circle-question text-[10px]" />
                <span>Verified Disclosures</span>
              </div>
              <h2 className="brand-h2 font-extrabold text-[#071B46] tracking-tight leading-tight text-xl sm:text-2xl lg:text-[26px]">
                Questions about {title}
              </h2>
              <p className="text-xs sm:text-sm text-[#667085] mt-2 leading-relaxed">
                Key regulatory consumer protections, IRDAI dispute turnaround timelines, and statutory rights for policyholders.
              </p>

              {/* Regulatory Assurance Callout Card */}
              <div className="mt-5 p-4 rounded-2xl bg-white border border-[#DCE2EB] shadow-2xs">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#E4F4EC] text-[#0A8754] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <i className="fa-solid fa-shield-halved text-sm" />
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-[#071B46]">
                      Statutory Protection
                    </h4>
                    <p className="text-[11px] text-[#46526B] mt-1 leading-relaxed">
                      All consumer queries and claim settlement rights are legally governed under IRDAI regulations and Section 45 of the Insurance Act 1938.
                    </p>
                  </div>
                </div>
              </div>

              {/* Regulatory Grievance Reference */}
              <div className="mt-3 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] text-[#46526B] flex items-center gap-2.5">
                <i className="fa-solid fa-headset text-[#071B46] text-xs flex-shrink-0" />
                <span className="leading-snug">
                  IRDAI Grievance Portal: <strong className="text-[#071B46]">Bima Bharosa</strong> (toll-free 155255)
                </span>
              </div>
            </div>

            {/* Right Column: Perfectly aligns with Main Content Column (flex-1) */}
            <div className="w-full lg:flex-1 min-w-0 space-y-3.5">
              {defaultFaqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={idx}
                    className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden shadow-2xs ${
                      isOpen
                        ? "border-[#FF5A0A]/40 shadow-xs ring-1 ring-[#FF5A0A]/15"
                        : "border-[#DCE2EB] hover:border-[#CBD5E1]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleFaq(idx)}
                      className="w-full flex items-center justify-between gap-4 text-left cursor-pointer transition-colors hover:bg-[#FAFBFD]"
                      aria-expanded={isOpen}
                      style={{
                        background: "transparent",
                        border: "none",
                        width: "100%",
                        textAlign: "left",
                        cursor: "pointer",
                        padding: "16px 20px",
                      }}
                    >
                      <div className="flex items-center gap-3 min-w-0 pr-2">
                        <span className="w-6 h-6 rounded-lg bg-[#F4F7FB] border border-[#E2E8F0] text-[#071B46] text-[11px] font-extrabold flex items-center justify-center flex-shrink-0">
                          Q{idx + 1}
                        </span>
                        <span className="font-extrabold text-[13.5px] sm:text-[14.5px] text-[#071B46] leading-snug">
                          {faq.question}
                        </span>
                      </div>
                      <span
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-200 shadow-2xs ${
                          isOpen
                            ? "bg-[#FF5A0A] text-white rotate-180"
                            : "bg-[#F4F7FB] border border-[#E2E8F0] text-[#46526B] hover:bg-[#EEF2F7]"
                        }`}
                      >
                        <i className="fa-solid fa-chevron-down text-[10px]" />
                      </span>
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-5 sm:px-6 sm:pb-5 pt-0">
                        <div className="pt-3 border-t border-[#F1F4F9] pl-9">
                          <p className="text-xs sm:text-[13.5px] text-[#46526B] leading-relaxed">
                            {faq.answer}
                          </p>
                          <div className="mt-3 flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0A8754] bg-[#E4F4EC] px-2 py-0.5 rounded-md border border-[#B9E6CF]">
                              <i className="fa-solid fa-check text-[9px]" />
                              <span>Statutory IRDAI Compliance</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

          </div>
        </section>
      </div>

      {/* ========================================================= */}
      {/* FULL-SCREEN STORY VIEWER MODAL (.sv)                      */}
      {/* Exact UI/UX, animations, and content flow from prototype  */}
      {/* ========================================================= */}
      {fullScreenModal && (
        <div
          className="sv"
          role="dialog"
          aria-modal="true"
          aria-label="Plan stories"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFullScreenModal(false);
          }}
        >
          <div className="sv__panel">
            {/* 9:16 Aspect Frame (.sv__frame) */}
            <div className="sv__frame">
              
              {/* Segmented Progress Bars (.st__bars) */}
              <div className="st__bars" aria-hidden="true">
                {storyCards.map((_, idx) => (
                  <i key={idx}>
                    <b
                      style={{
                        width: idx === activeCard ? `${storyProgress}%` : idx < activeCard ? "100%" : "0%",
                      }}
                    />
                  </i>
                ))}
              </div>

              {/* Top Header Bar (.st__top) */}
              <div className="st__top">
                <div className="st__avatar" aria-hidden="true">
                  <i className="fa-solid fa-shield-halved text-[#071B46] text-sm" />
                </div>
                <div className="st__who">
                  <b>TrustValue</b>
                  <span>{storyCards[activeCard].badgeText} · {title}</span>
                </div>
                <button
                  type="button"
                  className="st__btn"
                  onClick={() => setIsPlaying(!isPlaying)}
                  aria-label={isPlaying ? "Pause stories" : "Play stories"}
                  title={isPlaying ? "Pause" : "Play"}
                >
                  <i className={`fa-solid ${isPlaying ? "fa-pause" : "fa-play"} text-xs`} />
                </button>
                <button
                  type="button"
                  className="st__btn"
                  onClick={() => setFullScreenModal(false)}
                  aria-label="Close stories"
                  title="Close"
                >
                  <i className="fa-solid fa-xmark text-sm" />
                </button>
              </div>

              {/* Tap Zones for Story Navigation (.st__tap) with Hold & Swipe */}
              <button
                type="button"
                className="st__tap st__tap--prev"
                aria-label="Previous story"
                onPointerDown={handlePointerDown}
                onPointerUp={(e) =>
                  handlePointerUp(e, () => {
                    setActiveCard((c) => (c > 0 ? c - 1 : 5));
                    setStoryProgress(0);
                    playBeep(440);
                  })
                }
                onPointerLeave={handlePointerLeave}
              />
              <button
                type="button"
                className="st__tap st__tap--next"
                aria-label="Next story"
                onPointerDown={handlePointerDown}
                onPointerUp={(e) =>
                  handlePointerUp(e, () => {
                    setActiveCard((c) => (c < 5 ? c + 1 : 0));
                    setStoryProgress(0);
                    playBeep(480);
                  })
                }
                onPointerLeave={handlePointerLeave}
              />

              {/* Active Card Body - Center Content */}
              <div className="relative z-10 my-auto px-6 py-4 flex flex-col items-center justify-center text-center">
                <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-[#FFAA00] text-[10px] font-black uppercase tracking-wider mb-2 border border-white/10">
                  {storyCards[activeCard].badgeText}
                </span>
                {storyCards[activeCard].renderStoryBody()}
              </div>

              {/* Source Attribution Line at Bottom of Frame */}
              <div className="relative z-10 px-5 pb-4 pt-2 text-[10px] text-white/50 border-t border-white/10 flex items-center justify-between">
                <span>Source: Regulatory public records</span>
                <span className="font-bold text-white/70">trustvalue.ai</span>
              </div>

            </div>

            {/* Bottom Actions (.sv__foot) */}
            <div className="sv__foot">
              <button
                type="button"
                onClick={() => {
                  setFullScreenModal(false);
                  scrollToSection("rate-it");
                }}
                className="btn btn--signal w-full shadow-lg"
              >
                <span>Rate it in 7 seconds</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
