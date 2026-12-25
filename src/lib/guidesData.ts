export interface GuideTopic {
  slug: string;
  sectorSlug: string;
  title: string;
  summary: string;
  checklist: string[];
}

export const GUIDE_TOPICS: GuideTopic[] = [
  {
    slug: "insurance",
    sectorSlug: "insurance",
    title: "Insurance Buyer Guides",
    summary:
      "How much cover is enough, what a claim involves, waiting periods, and how to exit a policy you regret.",
    checklist: [
      "Verify IRDAI claim settlement ratio and solvency buffer above 1.50x.",
      "Review Section 45 three-year incontestability rules before buying term life.",
      "Check cashless hospital exclusions, room-rent sub-limits, and waiting clauses.",
    ],
  },
  {
    slug: "banking-and-loans",
    sectorSlug: "banking",
    title: "Banking & Loans Guides",
    summary:
      "What an interest rate really costs, reset norms, foreclosure fees, and RBI Ombudsman escalation timelines.",
    checklist: [
      "Check external benchmark (EBLR/repo) spread and reset frequency.",
      "Confirm zero prepayment penalties on floating-rate individual home loans.",
      "Verify failed UPI / NetBanking chargeback SLA under RBI guidelines.",
    ],
  },
  {
    slug: "investments",
    sectorSlug: "investments",
    title: "Investments & Funds Guides",
    summary:
      "Total expense ratios, exit loads, lock-ins, and what past returns do and do not tell you.",
    checklist: [
      "Compare direct plan expense ratios against benchmark tracking error.",
      "Check exit load windows and capital-gains holding thresholds.",
      "Review SEBI complaint redressal (SCORES) resolution turnaround.",
    ],
  },
  {
    slug: "telecom",
    sectorSlug: "telecom",
    title: "Telecom & Broadband Guides",
    summary:
      "Plans, validity rules, FUP speed throttling, and deposit charges that appear after you sign up.",
    checklist: [
      "Check effective 28-day vs 30-day billing cycle cost per month.",
      "Verify post-FUP speed caps and router security deposit refund clauses.",
      "Confirm TRAI DND / tariff portability timelines.",
    ],
  },
  {
    slug: "automobiles",
    sectorSlug: "automobiles",
    title: "Cars & Two-Wheelers Guides",
    summary:
      "Warranty terms, real-world mileage or EV range, service costs, and what to inspect before delivery.",
    checklist: [
      "Inspect battery warranty state-of-health (SoH) threshold on EVs.",
      "Check periodic workshop service cost estimates over 5 years.",
      "Complete pre-delivery inspection (PDI) before vehicle registration.",
    ],
  },
  {
    slug: "reading-reviews",
    sectorSlug: "insurance",
    title: "Reading a Review & Understanding TrustScores",
    summary:
      "How to separate lived customer signals from marketing noise, and how TrustValue computes every score from a 50/100 baseline.",
    checklist: [
      "Every brand starts at an average baseline of 50/100 with no paid placement.",
      "Higher verification weight is given to verified email/policyholder submissions.",
      "Look at confidence level and trend alongside the headline score.",
    ],
  },
];
