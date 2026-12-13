import { NextResponse } from "next/server";
import { fetchHomePageContent } from "@/lib/cms";

export const dynamic = "force-dynamic";

/** Proxies CMS home payload for legacy clients; storefront uses fetchHomePageContent() server-side. */
export async function GET() {
  const content = await fetchHomePageContent();
  return NextResponse.json(
    { data: content, source: "cms-api" },
    {
      headers: {
        "Cache-Control": "public, s-maxage=10, stale-while-revalidate=60",
      },
    },
  );
}