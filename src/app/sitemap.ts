import type { MetadataRoute } from "next";
import { getAllArticles } from "@/lib/articles";
import { CLUSTERS, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticPages = [
    "/",
    "/about/",
    "/privacy-policy/",
    "/terms-of-service/",
    "/amazon-affiliate-disclosure/",
    "/legal-notice/",
    "/contact/",
  ].map((p) => ({
    url: `${SITE_URL}${p}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: p === "/" ? 1.0 : 0.4,
  }));

  const clusterPages = CLUSTERS.map((c) => ({
    url: `${SITE_URL}/${c.slug}/`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  const articlePages = getAllArticles().map((a) => ({
    url: `${SITE_URL}/${a.cluster}/${a.slug}/`,
    lastModified: new Date(a.updatedAt || now),
    changeFrequency: "monthly" as const,
    priority: a.type === "transactional" ? 0.85 : 0.75,
  }));

  return [...staticPages, ...clusterPages, ...articlePages];
}
