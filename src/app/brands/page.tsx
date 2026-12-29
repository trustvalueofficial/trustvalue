import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RequestSectorTrigger } from "@/components/sectors";
import { fetchLiveProviders, fetchLiveSectors } from "@/lib/cms";
import { TV_BRANDS } from "@/lib/data/universalData";
import { getSectorFaIcon } from "@/lib/icons";
import { paths } from "@/lib/routing";
import { meta } from "@/lib/seo";

export const metadata: Metadata = meta(
  "All Audited Brands & Providers – TrustValue",
  "Browse every consumer brand and statutory provider mapped across all 18 sectors on TrustValue.ai.",
  "/brands"
);

const SECTOR_INDEX_SLUGS: Record<string, string> = {
  "0": "insurance",
  "1": "banking",
  "2": "investments",
  "3": "healthcare",
  "4": "pharma",
  "5": "telecom",
  "6": "internet-ott",
  "7": "food",
  "8": "agriculture",
  "9": "real-estate",
  "10": "utilities",
  "11": "automobiles",
  "12": "travel",
  "13": "education",
  "14": "electronics",
  "15": "retail",
  "16": "jobs-skilling",
  "17": "government",
};

export default async function AllBrandsDirectoryPage() {
  const [sectors, cmsProviders] = await Promise.all([
    fetchLiveSectors(),
    fetchLiveProviders(),
  ]);

  return (
    <div className="page max-w-[1200px] mx-auto px-4 sm:px-6 py-4 sm:py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: paths.home() },
          { name: "All Brands", href: "/brands" },
        ]}
      />

      <div className="sector-hero" style={{ marginBottom: "32px" }}>
        <div className="sector-hero__badge">
          <i className="fa-solid fa-building-shield text-[11px] text-[#047857]" aria-hidden="true" />
          <span>Multi-Sector Brand Directory</span>
        </div>
        <h1>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "48px",
              height: "48px",
              borderRadius: "14px",
              background: "#FFF4EE",
              color: "#FF5A0A",
              fontSize: "1.35rem",
            }}
            aria-hidden="true"
          >
            <i className="fa-solid fa-layer-group" />
          </span>
          <span>Insurance Brands &amp; Providers ({cmsProviders.length}+ Audited)</span>
        </h1>
        <p className="lead">
          Explore verified brand profiles in the Insurance sector. Every brand starts at an average baseline of 40/100 and moves strictly with verified ratings, Google branch telemetry, and regulatory audits.
        </p>
        <div style={{ display: "flex", gap: "10px", marginTop: "18px", flexWrap: "wrap", alignItems: "center" }}>
          <Link
            href="/write-review"
            style={{
              padding: "10px 20px",
              borderRadius: "9999px",
              backgroundColor: "#FF5A0A",
              color: "#06132F",
              fontWeight: 800,
              fontSize: "0.875rem",
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <i className="fa-solid fa-star" aria-hidden="true" />
            <span>Rate a Brand</span>
          </Link>
          <RequestSectorTrigger buttonLabel="Request Brand in Upcoming Sector" />
          <Link
            href={paths.sectors()}
            style={{
              padding: "10px 20px",
              borderRadius: "9999px",
              backgroundColor: "#EEF2F7",
              color: "#071B46",
              fontWeight: 700,
              fontSize: "0.875rem",
              textDecoration: "none",
            }}
          >
            Browse Insurance Sector
          </Link>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "40px" }}>
        {sectors.map((sector) => {
          const liveProviders = cmsProviders.filter((p) => sector.slug in p.sectors);
          const fallbackTuples = Object.entries(SECTOR_INDEX_SLUGS)
            .filter(([, slug]) => slug === sector.slug)
            .flatMap(([id]) => TV_BRANDS[id] || []);
          const seen = new Set(liveProviders.map((p) => p.name.toLowerCase()));
          const extraNames = fallbackTuples.filter(([name]) => !seen.has(name.toLowerCase()));

          return (
            <section
              key={sector.slug}
              style={{
                border: "1px solid #DCE2EB",
                borderRadius: "16px",
                padding: "20px",
                backgroundColor: "#FFFFFF",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px",
                  marginBottom: "16px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <i className={`fa-solid ${getSectorFaIcon(sector.slug)} text-[#FF5A0A]`} aria-hidden="true" />
                  <h2 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#071B46", margin: 0 }}>
                    {sector.name}
                  </h2>
                </div>
                <div style={{ display: "flex", gap: "12px", fontSize: "0.85rem", fontWeight: 700 }}>
                  <Link href={paths.sector(sector.slug)} style={{ color: "#071B46" }}>
                    Sector Hub &rarr;
                  </Link>
                  <Link href={paths.brands(sector.slug)} style={{ color: "#FF5A0A" }}>
                    {sector.labels.providers} ({liveProviders.length}) &rarr;
                  </Link>
                </div>
              </div>

              {liveProviders.length > 0 ? (
                <div className="grid-4" style={{ gap: "12px" }}>
                  {liveProviders.map((p) => (
                    <Link
                      key={p.slug}
                      href={paths.provider(sector.slug, p.slug)}
                      className="card link-card"
                      style={{ padding: "14px", borderRadius: "12px", textDecoration: "none" }}
                    >
                      <strong style={{ color: "#071B46", fontSize: "0.95rem", display: "block" }}>
                        {p.name}
                      </strong>
                      <small style={{ color: "#667085", fontSize: "0.78rem" }}>
                        {p.sectors[sector.slug]?.registration || "Verified Brand Profile"}
                      </small>
                    </Link>
                  ))}
                </div>
              ) : (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {extraNames.map(([name, sub, brandSlug]) => (
                    <Link
                      key={brandSlug}
                      href={`/write-review?sector=${encodeURIComponent(sector.slug)}&brand=${encodeURIComponent(brandSlug)}`}
                      style={{
                        padding: "8px 12px",
                        borderRadius: "10px",
                        border: "1px solid #DCE2EB",
                        backgroundColor: "#F8FAFC",
                        fontSize: "0.85rem",
                        fontWeight: 600,
                        color: "#071B46",
                        textDecoration: "none",
                      }}
                    >
                      {name} <span style={{ color: "#667085", fontWeight: 400 }}>· {sub}</span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
