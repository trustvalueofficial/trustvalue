import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAncestors, getCategory, getCity, getOffering, getProvider, getSector, mergeAttributes } from "@/lib/cms";
import { DEFAULT_AVERAGE_TRUST_SCORE, extractProviderHqHint, fetchLiveTrustScoreData } from "@/lib/trustScore";
import { paths } from "@/lib/routing";
import { canonical, isIndexable, meta, schemaType } from "@/lib/seo";
import { Breadcrumbs } from "./Breadcrumbs";
import { JsonLd } from "./JsonLd";
import { TEMPLATES } from "./templates";

/** Resolve everything an offering/variant URL needs, or null if any link in the chain is missing. */
function load(sectorSlug: string, providerSlug: string, offeringSlug: string, variantSlug?: string) {
  const sector = getSector(sectorSlug);
  const provider = getProvider(providerSlug);
  const offering = getOffering(sectorSlug, providerSlug, offeringSlug);
  const profile = provider?.sectors[sectorSlug];
  if (!sector || !provider || !offering || !profile) return null;
  const variant = variantSlug ? offering.variants?.find((v) => v.slug === variantSlug) : undefined;
  if (variantSlug && !variant) return null;
  const category = getCategory(sectorSlug, offering.primaryCategory.split("/"));
  if (!category) return null;
  return { sector, provider, profile, offering, variant, category, values: mergeAttributes(offering, variantSlug) };
}

export function offeringMetadata(s: string, p: string, o: string, v?: string): Metadata {
  const d = load(s, p, o, v);
  if (!d) return {};
  // One canonical URL per offering: variants point back to the offering page.
  const url = paths.offering(s, p, o);
  const m = meta(
    `${d.offering.name}${d.variant ? ` ${d.variant.name}` : ""} – ${d.provider.name}`,
    d.offering.summary ?? `${d.offering.name} by ${d.provider.name}`,
    url,
    isIndexable(d.offering, d.sector, d.values),
  );
  return m;
}

export async function OfferingPage({ s, p, o, v }: { s: string; p: string; o: string; v?: string }) {
  const d = load(s, p, o, v);
  if (!d) notFound();
  const { sector, provider, profile, offering, variant, category } = d;
  const placeCityName = offering.place?.city ? getCity(offering.place.city)?.name : undefined;
  const hqHint = offering.place
    ? [offering.place.address, offering.place.locality, placeCityName, offering.place.state]
        .filter(Boolean)
        .join(", ") || undefined
    : extractProviderHqHint(provider, profile);
  const liveData = await fetchLiveTrustScoreData(offering.slug, {
    name: offering.name,
    level: "PRODUCT",
    industry: s,
    parentSlug: provider.slug,
    parentName: provider.name,
    hqHint: offering.place ? hqHint : undefined,
    googlePlaceId: provider.googlePlaceId,
    fallbackScore: DEFAULT_AVERAGE_TRUST_SCORE,
  });
  const Template = TEMPLATES[category.template];
  const crumbs = [
    { name: "Home", href: paths.home() },
    { name: sector.name, href: paths.sector(s) },
    { name: "Brands", href: paths.brands(s) },
    { name: provider.name, href: paths.provider(s, p) },
    { name: offering.name, href: paths.offering(s, p, o) },
    ...(variant ? [{ name: variant.name, href: paths.variant(s, p, o, variant.slug) }] : []),
  ];
  return (
    <>
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 pt-3">
        <Breadcrumbs items={crumbs} />
      </div>
      <Template
        {...d}
        attrs={category.attributes}
        initialTrustScore={liveData.score}
        initialGoogleRating={liveData.googleRating}
        initialGoogleRatingCount={liveData.googleRatingCount}
        initialGoogleHeadBranchRating={liveData.googleHeadBranchRating}
        initialGoogleHeadBranchReviewCount={liveData.googleHeadBranchReviewCount}
        initialGoogleLocalRating={liveData.googleLocalRating}
        initialGoogleLocalReviewCount={liveData.googleLocalReviewCount}
        initialGoogleBranchCount={liveData.googleBranchCount}
        initialGoogleIsThinSample={liveData.googleIsThinSample}
        initialGoogleMapsUri={liveData.googleMapsUri}
        initialGoogleDisplayName={liveData.googleDisplayName}
        initialGoogleFormattedAddress={liveData.googleFormattedAddress}
        initialGoogleScope={liveData.googleScope}
        initialGoogleBranchLabel={liveData.googleBranchLabel}
        initialTrustValueReviewCount={liveData.trustValueReviewCount}
        hqHint={hqHint}
      />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": schemaType(category.template, sector, category),
        name: offering.name, description: offering.summary,
        provider: { "@type": "Organization", name: provider.name },
        url: canonical(paths.offering(s, p, o)),
      }} />
    </>
  );
}
