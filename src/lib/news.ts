import type { NewsItem } from "./types";

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function formatShortDate(raw?: string): string {
  if (!raw) {
    const now = new Date();
    return `${String(now.getUTCDate()).padStart(2, "0")} ${MONTHS[now.getUTCMonth()]} ${now.getUTCFullYear()}`;
  }
  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    return `${String(parsed.getUTCDate()).padStart(2, "0")} ${MONTHS[parsed.getUTCMonth()]} ${parsed.getUTCFullYear()}`;
  }
  return raw.slice(0, 16);
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * 12-hour cached server-side fallback when backend cms_providers does not yet
 * have newsList populated (e.g. before initial Cloud SQL content import).
 */
export async function fetchLiveNewsFallback(
  name: string,
  sectorSlug: string,
  maxRecords = 4,
): Promise<NewsItem[]> {
  const hint = sectorSlug === "insurance" ? "insurance" : "";
  const query = `"${name}" ${hint}`.trim();
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-IN&gl=IN&ceid=IN:en`;

  try {
    const res = await fetch(url, {
      headers: {
        Accept: "application/rss+xml, application/xml, text/xml",
        "User-Agent": "TrustValueBot/1.0",
      },
      next: { revalidate: 43200 }, // 12 hours
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const items = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
    const out: NewsItem[] = [];
    const seen = new Set<string>();

    for (const itemXml of items) {
      const rawTitle = itemXml.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "";
      const rawLink = itemXml.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? "";
      const rawDate = itemXml.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] ?? "";
      const rawSource = itemXml.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1] ?? "";

      const title = decodeXmlEntities(rawTitle).replace(/\s+-\s+[^-]+$/, "").trim();
      const source = decodeXmlEntities(rawSource) || "Google News";
      if (!title || title.length < 8) continue;
      const key = title.toLowerCase().slice(0, 60);
      if (seen.has(key)) continue;
      seen.add(key);

      out.push({
        date: formatShortDate(rawDate),
        title,
        desc: `Published by ${source}.`,
        url: rawLink.trim() || undefined,
        source,
      });
      if (out.length >= maxRecords) break;
    }
    return out;
  } catch {
    return [];
  }
}
