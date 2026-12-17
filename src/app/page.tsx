import type { Metadata } from "next";
import HomePageClient from "@/components/home/HomePageClient";
import { fetchHomePageContent, getProvidersForSector } from "@/lib/cms";

const LAB_SECTOR_SLUGS = [
  "insurance",
  "banking",
  "telecom",
  "automobiles",
  "electronics",
  "healthcare",
  "education",
] as const;

/** ISR window for `/` when child fetches use tagged cache (production). */
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const home = await fetchHomePageContent();
  return {
    title: home.seo?.title ?? "TrustValue | The Global Trust Index",
    description: home.seo?.description,
    keywords: home.seo?.focusKeyword ? [home.seo.focusKeyword] : undefined,
  };
}

export default async function HomePage() {
  const content = await fetchHomePageContent();
  const liveSectorBrands = Object.fromEntries(
    LAB_SECTOR_SLUGS.map((secSlug) => [
      secSlug,
      getProvidersForSector(secSlug).map((p) => ({
        name: p.name,
        slug: p.slug,
        sub: p.sectors[secSlug]?.registration || p.parentGroup || "",
      })),
    ])
  );
  return <HomePageClient content={content} liveSectorBrands={liveSectorBrands} />;
}