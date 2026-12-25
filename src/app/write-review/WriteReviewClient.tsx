"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { TrustScoreWidget } from "@/components/trustscorecomponent";

export interface ReviewBrandOption {
  slug: string;
  name: string;
  sub?: string;
  hasPage: boolean;
}

export interface ReviewSectorGroup {
  slug: string;
  name: string;
  brands: ReviewBrandOption[];
}

export function WriteReviewClient({
  sectors,
  initialSector,
  initialBrand,
}: {
  sectors: ReviewSectorGroup[];
  initialSector?: string;
  initialBrand?: string;
}) {
  const defaultSector =
    sectors.find((s) => s.slug === initialSector)?.slug || sectors[0]?.slug || "insurance";
  const [selectedSectorSlug, setSelectedSectorSlug] = useState(defaultSector);

  const activeSector = useMemo(
    () => sectors.find((s) => s.slug === selectedSectorSlug) || sectors[0],
    [sectors, selectedSectorSlug]
  );

  const [selectedBrandSlug, setSelectedBrandSlug] = useState(() => {
    const targetBrands = sectors.find((s) => s.slug === defaultSector)?.brands || [];
    return (
      targetBrands.find((b) => b.slug === initialBrand)?.slug || targetBrands[0]?.slug || ""
    );
  });

  const activeBrand = useMemo(() => {
    const list = activeSector?.brands || [];
    return list.find((b) => b.slug === selectedBrandSlug) || list[0] || null;
  }, [activeSector, selectedBrandSlug]);

  const handleSectorChange = (nextSector: string) => {
    setSelectedSectorSlug(nextSector);
    const list = sectors.find((s) => s.slug === nextSector)?.brands || [];
    setSelectedBrandSlug(list[0]?.slug || "");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div
        style={{
          backgroundColor: "#FFFFFF",
          border: "1px solid #DCE2EB",
          borderRadius: "16px",
          padding: "20px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "16px",
        }}
      >
        <div>
          <label
            htmlFor="wr-sector"
            style={{ display: "block", fontSize: "12px", fontWeight: 800, color: "#071B46", marginBottom: "6px" }}
          >
            1. Choose Sector
          </label>
          <select
            id="wr-sector"
            value={activeSector?.slug || ""}
            onChange={(e) => handleSectorChange(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: "10px",
              border: "1px solid #CBD5E1",
              backgroundColor: "#FFFFFF",
              color: "#071B46",
              fontSize: "14px",
              fontWeight: 700,
            }}
          >
            {sectors.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="wr-brand"
            style={{ display: "block", fontSize: "12px", fontWeight: 800, color: "#071B46", marginBottom: "6px" }}
          >
            2. Choose Brand or Provider
          </label>
          <select
            id="wr-brand"
            value={activeBrand?.slug || ""}
            onChange={(e) => setSelectedBrandSlug(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: "10px",
              border: "1px solid #CBD5E1",
              backgroundColor: "#FFFFFF",
              color: "#071B46",
              fontSize: "14px",
              fontWeight: 700,
            }}
          >
            {(activeSector?.brands || []).map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {activeBrand && activeSector && (
        <div>
          <TrustScoreWidget
            key={`${activeSector.slug}:${activeBrand.slug}`}
            entitySlug={activeBrand.slug}
            entityName={activeBrand.name}
            entityLevel="BRAND"
            industry={activeSector.slug}
            fallbackScore={50}
            title={`Rate & Review ${activeBrand.name}`}
          />
          {activeBrand.hasPage && (
            <div style={{ textAlign: "right", marginTop: "8px" }}>
              <Link
                href={`/${activeSector.slug}/brands/${activeBrand.slug}`}
                style={{ fontSize: "13px", fontWeight: 700, color: "#FF5A0A" }}
              >
                View full {activeBrand.name} audit profile &rarr;
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
