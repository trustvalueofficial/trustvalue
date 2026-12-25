import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getProvidersForSector, getSectors } from "@/lib/cms";
import { TV_BRANDS } from "@/lib/data/universalData";
import { paths } from "@/lib/routing";
import { meta } from "@/lib/seo";
import { WriteReviewClient, type ReviewBrandOption, type ReviewSectorGroup } from "./WriteReviewClient";

export const metadata: Metadata = meta(
  "Write a Review – Rate Any Brand on TrustValue",
  "Submit a verified rating or real customer experience across all 18 consumer sectors on TrustValue.ai.",
  "/write-review"
);

const SECTOR_INDEX_BY_SLUG: Record<string, string> = {
  insurance: "0",
  banking: "1",
  investments: "2",
  healthcare: "3",
  pharma: "4",
  telecom: "5",
  "internet-ott": "6",
  food: "7",
  agriculture: "8",
  "real-estate": "9",
  utilities: "10",
  automobiles: "11",
  travel: "12",
  education: "13",
  electronics: "14",
  retail: "15",
  "jobs-skilling": "16",
  government: "17",
};

export default async function WriteReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ sector?: string; brand?: string }>;
}) {
  const { sector: initialSector, brand: initialBrand } = await searchParams;
  const sectors = getSectors();

  const sectorGroups: ReviewSectorGroup[] = sectors.map((sector) => {
    const live = getProvidersForSector(sector.slug).map<ReviewBrandOption>((p) => ({
      slug: p.slug,
      name: p.name,
      sub: p.sectors[sector.slug]?.registration || p.parentGroup,
      hasPage: true,
    }));
    const tvId = SECTOR_INDEX_BY_SLUG[sector.slug];
    const fallback = (tvId ? TV_BRANDS[tvId] || [] : []).map<ReviewBrandOption>(([name, sub, slug]) => ({
      slug,
      name,
      sub,
      hasPage: false,
    }));
    const seenSlugs = new Set<string>();
    const seenNames = new Set<string>();
    const merged: ReviewBrandOption[] = [];
    for (const item of [...live, ...fallback]) {
      const n = item.name.trim().toLowerCase();
      if (seenSlugs.has(item.slug) || seenNames.has(n)) continue;
      seenSlugs.add(item.slug);
      seenNames.add(n);
      merged.push(item);
    }
    return {
      slug: sector.slug,
      name: sector.name,
      brands: merged,
    };
  });

  return (
    <div className="page max-w-[960px] mx-auto px-4 sm:px-6 py-4 sm:py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: paths.home() },
          { name: "Write a Review", href: "/write-review" },
        ]}
      />

      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 800, color: "#071B46", margin: "8px 0" }}>
          Share Your Experience
        </h1>
        <p style={{ fontSize: "1rem", color: "#46526B", margin: 0, maxWidth: "65ch" }}>
          Every verified rating moves the brand&apos;s live TrustScore from its 50/100 baseline. Pick a sector and brand below to lock your experience in seconds.
        </p>
      </div>

      <WriteReviewClient
        sectors={sectorGroups}
        initialSector={initialSector}
        initialBrand={initialBrand}
      />
    </div>
  );
}
