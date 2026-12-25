import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getBlogs } from "@/lib/cms";
import { paths } from "@/lib/routing";
import { GUIDE_TOPICS } from "@/lib/guidesData";
import { meta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = meta(
  "Consumer Guides & Checklists – TrustValue",
  "Plain-language guides to insurance, banking, investments, telecom, automobiles, and reading verified reviews.",
  "/guides"
);

export default async function GuidesIndexPage() {
  const articles = await getBlogs({ limit: 8 });

  return (
    <div className="page max-w-[1200px] mx-auto px-4 sm:px-6 py-4 sm:py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: paths.home() },
          { name: "Guides", href: "/guides" },
        ]}
      />

      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 800, color: "#071B46", margin: "8px 0" }}>
          Guides Before You Choose
        </h1>
        <p style={{ fontSize: "1rem", color: "#46526B", maxWidth: "66ch", margin: 0 }}>
          Plain-language checklists for high-stakes financial, healthcare, telecom, and mobility decisions.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "18px", marginBottom: "40px" }}>
        {GUIDE_TOPICS.map((g) => (
          <Link
            key={g.slug}
            href={`/guides/${g.slug}`}
            className="card link-card"
            style={{ padding: "20px", borderRadius: "16px", textDecoration: "none", display: "block" }}
          >
            <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#071B46", margin: "0 0 8px" }}>{g.title}</h2>
            <p style={{ fontSize: "0.9rem", color: "#46526B", margin: "0 0 12px", lineHeight: 1.5 }}>{g.summary}</p>
            <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#FF5A0A" }}>Read guide &rarr;</span>
          </Link>
        ))}
      </div>

      {articles.length > 0 && (
        <section>
          <h2 style={{ fontSize: "1.35rem", fontWeight: 800, color: "#071B46", marginBottom: "14px" }}>
            Latest Research Desk Articles
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
            {articles.slice(0, 6).map((a) => (
              <Link
                key={a.slug}
                href={paths.blogPost(a.sector || "universal", a.slug)}
                style={{
                  border: "1px solid #DCE2EB",
                  borderRadius: "14px",
                  padding: "16px",
                  backgroundColor: "#FFFFFF",
                  textDecoration: "none",
                }}
              >
                <span style={{ fontSize: "11px", fontWeight: 700, color: "#FF5A0A", textTransform: "uppercase" }}>
                  {a.sector || "Research"}
                </span>
                <strong style={{ display: "block", color: "#071B46", fontSize: "15px", marginTop: "4px" }}>
                  {a.title}
                </strong>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
