import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AmazonProductCard from "@/components/AmazonProductCard";
import { getClusterGear } from "@/lib/amazon";
import { getArticlesByCluster } from "@/lib/articles";
import { CLUSTERS, CLUSTER_MAP, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return CLUSTERS.map((c) => ({ cluster: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string }>;
}): Promise<Metadata> {
  const { cluster } = await params;
  const meta = CLUSTER_MAP[cluster];
  if (!meta) return {};

  const canonical = `${SITE_URL}/${meta.slug}/`;
  return {
    title: `${meta.name} — Measured Guides & Reviews`,
    description: meta.description,
    alternates: { canonical },
    openGraph: {
      title: `${meta.name} | ${SITE_DOMAIN}`,
      description: meta.description,
      url: canonical,
      type: "website",
    },
  };
}

export default async function ClusterHubPage({
  params,
}: {
  params: Promise<{ cluster: string }>;
}) {
  const { cluster } = await params;
  const meta = CLUSTER_MAP[cluster];
  if (!meta) notFound();

  const articles = getArticlesByCluster(meta.slug);
  const informational = articles.filter((a) => a.type === "informational");
  const transactional = articles.filter((a) => a.type === "transactional");
  const gear = getClusterGear(meta.slug)[0];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: meta.name,
        item: `${SITE_URL}/${meta.slug}/`,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-2 text-xs text-[#4b5563]"
      >
        <Link href="/" className="hover:text-[#0f2744] hover:underline">
          Home
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#14181f]">{meta.name}</span>
      </nav>

      <header className="rounded-3xl border border-[#e5e2db] bg-white p-7 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{meta.icon}</span>
          <span className="rounded-full bg-[#e6f3ef] px-3 py-1 text-xs font-semibold text-[#1f6f5b]">
            {transactional.length} Buyer&apos;s Guides · {informational.length}{" "}
            Measurement Guides
          </span>
        </div>
        <h1 className="mt-3 font-display text-3xl font-bold text-[#0f2744] sm:text-4xl">
          {meta.name}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#4b5563]">
          {meta.description}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/#calculator"
            className="rounded-lg bg-[#0f2744] px-4 py-2 text-xs font-semibold text-white hover:bg-[#193b66]"
          >
            Open Narrow Gap Fit Calculator
          </Link>
          <a
            href="#transactional-guides"
            className="rounded-lg border border-[#d6d3cb] bg-[#faf9f6] px-4 py-2 text-xs font-semibold text-[#0f2744] hover:border-[#c26a19]"
          >
            Jump to Product Comparisons ({transactional.length})
          </a>
        </div>
      </header>

      {gear ? (
        <AmazonProductCard
          item={gear}
          contextLabel={`Top Verified Pick in ${meta.shortName}`}
        />
      ) : null}

      {/* Informational Guides (No Images) */}
      {informational.length > 0 ? (
        <section id="measurement-guides" className="mt-10">
          <h2 className="font-display text-2xl font-bold text-[#0f2744]">
            Measurement, Clearance &amp; Troubleshooting Guides ({informational.length})
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {informational.map((art) => (
              <Link
                key={art.slug}
                href={`/${art.cluster}/${art.slug}/`}
                className="rounded-2xl border border-[#e5e2db] bg-white p-5 transition hover:border-[#1f6f5b] hover:shadow-sm"
              >
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1f6f5b]">
                  Informational Guide · {art.wordCount.toLocaleString()} words
                </span>
                <h3 className="mt-1 font-display text-base font-bold text-[#0f2744]">
                  {art.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs text-[#4b5563]">
                  {art.metaDescription}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* All Transactional Buyer's Guides (100% static crawlable HTML links) */}
      {transactional.length > 0 ? (
        <section id="transactional-guides" className="mt-12">
          <h2 className="font-display text-2xl font-bold text-[#0f2744]">
            Product Reviews &amp; Comparisons ({transactional.length})
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {transactional.map((art, idx) => (
              <Link
                key={art.slug}
                href={`/${art.cluster}/${art.slug}/`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#e5e2db] bg-white transition hover:border-[#c26a19] hover:shadow-sm"
              >
                {idx < 12 && art.imagePath ? (
                  <div className="aspect-[3/2] w-full overflow-hidden bg-[#f3f1ec]">
                    <img
                      src={art.imagePath}
                      alt={art.imageAlt || art.title}
                      width={960}
                      height={640}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                ) : null}
                <div className="flex flex-1 flex-col p-4">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#c26a19]">
                    Buyer&apos;s Guide · {art.wordCount.toLocaleString()} words
                  </span>
                  <h3 className="mt-1 font-display text-sm font-bold leading-snug text-[#0f2744] group-hover:text-[#c26a19]">
                    {art.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 flex-1 text-xs text-[#4b5563]">
                    {art.metaDescription}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
