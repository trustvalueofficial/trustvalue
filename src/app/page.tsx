import type { Metadata } from "next";
import HomePageClient from "@/components/home/HomePageClient";
import { fetchHomePageContent } from "@/lib/cms";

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
  return <HomePageClient content={content} />;
}