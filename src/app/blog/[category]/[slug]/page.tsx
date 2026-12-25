import type { Metadata } from "next";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { paths } from "@/lib/routing";
import { meta } from "@/lib/seo";
import { getBlog, getBlogs } from "@/lib/cms";
import { BlogPostClient } from "./BlogPostClient";

const LEGACY_BLOG_SLUG_REDIRECTS: Record<string, string> = {
  "nabh-cashless-hospital-turnaround-times": "/blog/healthcare",
  "irdai-3-year-incontestability-rule-explained": "/blog/insurance",
  "rera-carpet-area-vs-built-up-guide": "/blog/real-estate",
};

type Props = { params: Promise<{ category: string; slug: string }> };

export const dynamicParams = true;
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, slug } = await params;
  const post = await getBlog(slug);
  if (!post) return {};
  const canonicalCategory = post.sector || category;
  return meta(
    post.seo?.title || post.title,
    post.seo?.description || post.summary,
    paths.blogPost(canonicalCategory, slug)
  );
}

export default async function BlogPostPage({ params }: Props) {
  const { category, slug } = await params;
  const [post, allArticles] = await Promise.all([
    getBlog(slug),
    getBlogs(),
  ]);
  if (!post) {
    const legacyTarget = LEGACY_BLOG_SLUG_REDIRECTS[slug];
    if (legacyTarget) {
      permanentRedirect(legacyTarget);
    }
    notFound();
  }

  // Canonical sector redirect if URL sector does not match article's authoritative sector
  if (post.sector && post.sector.toLowerCase() !== category.toLowerCase()) {
    redirect(paths.blogPost(post.sector, post.slug));
  }

  // Find related articles (prefer same sector/related, then others for rich horizontal scroll)
  const sameSector = allArticles.filter(
    (a) => a.slug !== post.slug && (a.sector === post.sector || post.relatedSlugs?.includes(a.slug))
  );
  const otherSectors = allArticles.filter(
    (a) => a.slug !== post.slug && a.sector !== post.sector && !post.relatedSlugs?.includes(a.slug)
  );
  const relatedArticles = [...sameSector, ...otherSectors].slice(0, 6);

  return (
    <BlogPostClient
      post={post}
      category={category}
      relatedArticles={relatedArticles}
      allArticles={allArticles}
    />
  );
}
