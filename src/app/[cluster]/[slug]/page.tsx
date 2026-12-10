import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleLayout from "@/components/ArticleLayout";
import { getAllArticles, getArticleBySlug } from "@/lib/articles";
import { CLUSTER_MAP, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return getAllArticles().map((a) => ({
    cluster: a.cluster,
    slug: a.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string; slug: string }>;
}): Promise<Metadata> {
  const { cluster, slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article || article.cluster !== cluster) return {};

  const canonical = `${SITE_URL}/${article.cluster}/${article.slug}/`;
  const isTransactional = article.type === "transactional";

  return {
    title: article.title,
    description: article.metaDescription,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title: article.title,
      description: article.metaDescription,
      siteName: SITE_DOMAIN,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      ...(isTransactional && article.imagePath
        ? {
            images: [
              {
                url: `${SITE_URL}${article.imagePath}`,
                width: 960,
                height: 640,
                alt: article.imageAlt || article.title,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: isTransactional && article.imagePath ? "summary_large_image" : "summary",
      title: article.title,
      description: article.metaDescription,
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ cluster: string; slug: string }>;
}) {
  const { cluster, slug } = await params;
  if (!CLUSTER_MAP[cluster]) notFound();

  const article = getArticleBySlug(slug);
  if (!article || article.cluster !== cluster) notFound();

  const relatedArticles = article.relatedClusterSlugs
    .map((s) => getArticleBySlug(s))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  return <ArticleLayout article={article} relatedArticles={relatedArticles} />;
}
