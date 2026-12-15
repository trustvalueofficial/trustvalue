import type { Metadata } from "next";
import { paths } from "@/lib/routing";
import { meta } from "@/lib/seo";
import { getBlogs, getBlogCategories, getBlogPageContent } from "@/lib/cms";
import { BlogListingClient } from "./BlogListingClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = getBlogPageContent();
  return meta(
    content.seo?.title || content.title,
    content.seo?.description || content.description,
    paths.blog()
  );
}

export default async function BlogPage() {
  const [articles, allCategories] = await Promise.all([
    getBlogs(),
    getBlogCategories(),
  ]);
  const pageContent = getBlogPageContent();

  return (
    <BlogListingClient
      articles={articles}
      allCategories={allCategories}
      pageContent={pageContent}
    />
  );
}
