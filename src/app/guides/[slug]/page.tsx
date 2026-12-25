import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getBlogs, getSector } from "@/lib/cms";
import { paths } from "@/lib/routing";
import { GUIDE_TOPICS } from "@/lib/guidesData";
import { meta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = GUIDE_TOPICS.find((g) => g.slug === slug);
  if (!guide) return {};
  return meta(`${guide.title} – TrustValue`, guide.summary, `/guides/${guide.slug}`);
}

export default async function GuideDetailPage({ params }: Props) {
  const { slug } = await params;
  const guide = GUIDE_TOPICS.find((g) => g.slug === slug);
  if (!guide) notFound();

  const sector = getSector(guide.sectorSlug);
  const articles = await getBlogs({ sector: guide.sectorSlug, limit: 6 });

  return (
    <div className="page max-w-[960px] mx-auto px-4 sm:px-6 py-4 sm:py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: paths.home() },
          { name: "Guides", href: "/guides" },
          { name: guide.title, href: `/guides/${guide.slug}` },
        ]}
      />

      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 800, color: "#071B46", margin: "8px 0" }}>
          {guide.title}
        </h1>
        <p style={{ fontSize: "1.05rem", color: "#46526B", margin: "0 0 18px", lineHeight: 1.6 }}>
          {guide.summary}
        </p>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {sector && (
            <Link
              href={paths.sector(sector.slug)}
              style={{
                padding: "10px 18px",
                borderRadius: "9999px",
                backgroundColor: "#071B46",
                color: "#FFFFFF",
                fontWeight: 700,
                fontSize: "0.875rem",
                textDecoration: "none",
              }}
            >
              Explore {sector.name} &rarr;
            </Link>
          )}
          <Link
            href="/write-review"
            style={{
              padding: "10px 18px",
              borderRadius: "9999px",
              backgroundColor: "#FF5A0A",
              color: "#06132F",
              fontWeight: 800,
              fontSize: "0.875rem",
              textDecoration: "none",
            }}
          >
            Rate Your Experience
          </Link>
        </div>
      </div>

      <section
        style={{
          border: "1px solid #DCE2EB",
          borderRadius: "16px",
          padding: "22px",
          backgroundColor: "#FFFFFF",
          marginBottom: "28px",
        }}
      >
        <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#071B46", marginTop: 0 }}>
          Key Verification Checklist
        </h2>
        <ul style={{ margin: 0, paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "10px", color: "#334155" }}>
          {guide.checklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      {articles.length > 0 && (
        <section>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#071B46", marginBottom: "14px" }}>
            Related Research Dossiers
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "14px" }}>
            {articles.map((a) => (
              <Link
                key={a.slug}
                href={paths.blogPost(a.sector || guide.sectorSlug, a.slug)}
                style={{
                  border: "1px solid #DCE2EB",
                  borderRadius: "14px",
                  padding: "16px",
                  backgroundColor: "#FFFFFF",
                  textDecoration: "none",
                }}
              >
                <strong style={{ display: "block", color: "#071B46", fontSize: "15px" }}>{a.title}</strong>
                <span style={{ display: "block", color: "#667085", fontSize: "13px", marginTop: "6px" }}>
                  {a.summary || a.directAnswer}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
