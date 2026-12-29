import type { AttributeDef, AttrValue, Offering, Provider, ProviderProfile, ResolvedCategory, SectorConfig, Variant } from "@/lib/types";

export interface TemplateProps {
  sector: SectorConfig;
  provider: Provider;
  profile?: ProviderProfile;
  offering: Offering;
  variant?: Variant;
  category: ResolvedCategory;
  attrs: AttributeDef[];
  values: Record<string, AttrValue>;
  initialTrustScore?: number;
  initialGoogleRating?: number | null;
  initialGoogleRatingCount?: number;
  initialGoogleHeadBranchRating?: number | null;
  initialGoogleHeadBranchReviewCount?: number;
  initialGoogleLocalRating?: number | null;
  initialGoogleLocalReviewCount?: number;
  initialGoogleBranchCount?: number;
  initialGoogleIsThinSample?: boolean;
  initialGoogleMapsUri?: string | null;
  initialGoogleDisplayName?: string | null;
  initialGoogleFormattedAddress?: string | null;
  initialGoogleScope?: "ENTITY" | "BRAND_HEAD_BRANCH" | null;
  initialGoogleBranchLabel?: string | null;
  initialTrustValueReviewCount?: number;
  hqHint?: string;
}
