import { NextResponse } from "next/server";
import { getAllArticles } from "@/lib/articles";
import { CLUSTERS, LAST_DATA_VERIFIED, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export function generateStaticParams() {
  return [
    { part: "core-and-informational-1.xml" },
    { part: "informational-2.xml" },
    { part: "transactional-1.xml" },
    { part: "transactional-2.xml" },
    { part: "transactional-3.xml" },
  ];
}

function renderUrlSet(
  urls: Array<{ loc: string; lastmod: string; priority: string }>
) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ part: string }> }
) {
  const { part } = await context.params;
  const all = getAllArticles();
  const tx = all.filter((a) => a.type === "transactional");
  const info = all.filter((a) => a.type === "informational");

  let entries: Array<{ loc: string; lastmod: string; priority: string }> = [];

  if (part === "core-and-informational-1.xml") {
    const staticPaths = [
      "/",
      "/about/",
      "/privacy-policy/",
      "/terms-of-service/",
      "/amazon-affiliate-disclosure/",
      "/legal-notice/",
      "/contact/",
    ];
    entries = [
      ...staticPaths.map((p) => ({
        loc: `${SITE_URL}${p}`,
        lastmod: LAST_DATA_VERIFIED,
        priority: p === "/" ? "1.0" : "0.4",
      })),
      ...CLUSTERS.map((c) => ({
        loc: `${SITE_URL}/${c.slug}/`,
        lastmod: LAST_DATA_VERIFIED,
        priority: "0.85",
      })),
      ...info.slice(0, 500).map((a) => ({
        loc: `${SITE_URL}/${a.cluster}/${a.slug}/`,
        lastmod: a.updatedAt || LAST_DATA_VERIFIED,
        priority: "0.75",
      })),
    ];
  } else if (part === "informational-2.xml") {
    entries = info.slice(500).map((a) => ({
      loc: `${SITE_URL}/${a.cluster}/${a.slug}/`,
      lastmod: a.updatedAt || LAST_DATA_VERIFIED,
      priority: "0.75",
    }));
  } else if (part === "transactional-1.xml") {
    entries = tx.slice(0, 500).map((a) => ({
      loc: `${SITE_URL}/${a.cluster}/${a.slug}/`,
      lastmod: a.updatedAt || LAST_DATA_VERIFIED,
      priority: "0.85",
    }));
  } else if (part === "transactional-2.xml") {
    entries = tx.slice(500, 1000).map((a) => ({
      loc: `${SITE_URL}/${a.cluster}/${a.slug}/`,
      lastmod: a.updatedAt || LAST_DATA_VERIFIED,
      priority: "0.85",
    }));
  } else if (part === "transactional-3.xml") {
    entries = tx.slice(1000).map((a) => ({
      loc: `${SITE_URL}/${a.cluster}/${a.slug}/`,
      lastmod: a.updatedAt || LAST_DATA_VERIFIED,
      priority: "0.85",
    }));
  }

  return new NextResponse(renderUrlSet(entries), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
