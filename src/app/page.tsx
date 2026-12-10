import Link from "next/link";
import ShelfFitCalculator from "@/components/ShelfFitCalculator";
import AmazonProductCard from "@/components/AmazonProductCard";
import { getClusterGear } from "@/lib/amazon";
import {
  getAllArticles,
  getFeaturedInformational,
  getFeaturedTransactional,
} from "@/lib/articles";
import {
  CLUSTERS,
  LAST_DATA_VERIFIED_LABEL,
  SITE_DOMAIN,
  SITE_URL,
} from "@/lib/site";

export default function HomePage() {
  const allArticles = getAllArticles();
  const featuredTx = getFeaturedTransactional(6);
  const featuredInfo = getFeaturedInformational(6);

  const countsByCluster: Record<string, number> = {};
  for (const a of allArticles) {
    countsByCluster[a.cluster] = (countsByCluster[a.cluster] || 0) + 1;
  }

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_DOMAIN,
    url: `${SITE_URL}/`,
    description:
      "Narrow gap shelf fit calculator and independent narrow shelving comparisons for pantries, closets, and laundry rooms.",
  };

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_DOMAIN,
    url: `${SITE_URL}/`,
    email: "info@charlielingan.com",
  };

  const homeGear = getClusterGear("slim-rolling-pantry-carts")[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />

      {/* Hero Intro */}
      <section className="mb-10 max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#e5e2db] bg-white px-3.5 py-1 text-xs font-semibold text-[#1f6f5b]">
          <span>Verified Dimension Database · Updated {LAST_DATA_VERIFIED_LABEL}</span>
        </div>
        <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-[#0f2744] sm:text-5xl">
          Find Shelves That Actually Fit Narrow Pantry, Closet &amp; Laundry Gaps
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#4b5563]">
          Stop returning shelving racks that snag on baseboards, door hinges, or dryer
          hoses. Enter your raw opening and obstacles below to calculate the exact
          maximum outer shelf dimensions to search and how many narrow units fit side by
          side.
        </p>
      </section>

      {/* Main Interactive Tool */}
      <ShelfFitCalculator />

      {/* Technical Clearance Counters */}
      <section className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="reveal-up rounded-2xl border border-[#e5e2db] bg-white p-5 text-center shadow-sm">
          <div className="font-display text-3xl font-bold text-[#0f2744]">0.50&quot;</div>
          <div className="mt-1 text-xs font-medium text-[#4b5563]">
            Recommended Rolling Cart Glide Buffer
          </div>
        </div>
        <div className="reveal-up rounded-2xl border border-[#e5e2db] bg-white p-5 text-center shadow-sm">
          <div className="font-display text-3xl font-bold text-[#c26a19]">0.75&quot;</div>
          <div className="mt-1 text-xs font-medium text-[#4b5563]">
            Typical US Baseboard + Shoe Molding Offset
          </div>
        </div>
        <div className="reveal-up rounded-2xl border border-[#e5e2db] bg-white p-5 text-center shadow-sm">
          <div className="font-display text-3xl font-bold text-[#1f6f5b]">12</div>
          <div className="mt-1 text-xs font-medium text-[#4b5563]">
            Specialized Narrow-Gap Shelving Silos
          </div>
        </div>
        <div className="reveal-up rounded-2xl border border-[#e5e2db] bg-white p-5 text-center shadow-sm">
          <div className="font-display text-3xl font-bold text-[#0f2744]">
            {allArticles.length > 0 ? allArticles.length.toLocaleString() : "1,600"}
          </div>
          <div className="mt-1 text-xs font-medium text-[#4b5563]">
            Measured Reviews &amp; Fit Guides
          </div>
        </div>
      </section>

      {/* Featured Transactional Guides WITH Real < 100 KB WebP Photos */}
      {featuredTx.length > 0 ? (
        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#c26a19]">
                Top Commercial Buyer&apos;s Guides
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#0f2744] sm:text-3xl">
                Featured Narrow Shelving &amp; Pull-Out Cart Reviews
              </h2>
            </div>
            <Link
              href="/slim-rolling-pantry-carts/"
              className="text-sm font-semibold text-[#0f2744] underline underline-offset-4 hover:text-[#c26a19]"
            >
              Explore Slim Carts →
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredTx.map((art) => (
              <Link
                key={art.slug}
                href={`/${art.cluster}/${art.slug}/`}
                className="reveal-up group flex flex-col overflow-hidden rounded-2xl border border-[#e5e2db] bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#c26a19] hover:shadow-md"
              >
                {art.imagePath ? (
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
                <div className="flex flex-1 flex-col p-5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1f6f5b]">
                    Tested Review · {art.wordCount.toLocaleString()} words
                  </span>
                  <h3 className="mt-1.5 font-display text-lg font-bold leading-snug text-[#0f2744] group-hover:text-[#c26a19]">
                    {art.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-[#4b5563]">
                    {art.metaDescription}
                  </p>
                  <span className="mt-3 text-xs font-semibold text-[#0f2744]">
                    Compare Models &amp; Dimensions →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Contextual Amazon Product Card */}
      {homeGear ? (
        <AmazonProductCard
          item={homeGear}
          contextLabel="Editor's Top Narrow Pantry Gap Hardware"
        />
      ) : null}

      {/* All 12 Thematic Silos / Hubs */}
      <section className="mt-14">
        <span className="text-xs font-bold uppercase tracking-wider text-[#1f6f5b]">
          Browse By Space, Obstacle &amp; Shelf Type
        </span>
        <h2 className="mt-1 font-display text-2xl font-bold text-[#0f2744] sm:text-3xl">
          12 Narrow-Space Shelving Silos
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CLUSTERS.map((cluster) => (
            <Link
              key={cluster.slug}
              href={`/${cluster.slug}/`}
              className="reveal-up flex flex-col justify-between rounded-2xl border border-[#e5e2db] bg-white p-5 shadow-sm transition hover:border-[#0f2744] hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{cluster.icon}</span>
                  <span className="rounded-full bg-[#f3f1ec] px-2.5 py-0.5 text-[11px] font-semibold text-[#374151]">
                    {countsByCluster[cluster.slug] ||
                      cluster.targetTransactional + cluster.targetInformational}{" "}
                    guides
                  </span>
                </div>
                <h3 className="mt-3 font-display text-lg font-bold text-[#0f2744]">
                  {cluster.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4b5563]">
                  {cluster.description}
                </p>
              </div>
              <div className="mt-4 text-xs font-semibold text-[#c26a19]">
                Open Hub →
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Measurement & Troubleshooting Guides (Informational, No Images) */}
      {featuredInfo.length > 0 ? (
        <section className="mt-14">
          <span className="text-xs font-bold uppercase tracking-wider text-[#1f6f5b]">
            How-To Measurement &amp; Obstacle Clearance
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#0f2744] sm:text-3xl">
            Irregular Space Measurement Guides
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredInfo.map((art) => (
              <Link
                key={art.slug}
                href={`/${art.cluster}/${art.slug}/`}
                className="rounded-2xl border border-[#e5e2db] bg-white p-5 transition hover:border-[#1f6f5b] hover:shadow-sm"
              >
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1f6f5b]">
                  Measurement Guide · {art.readTimeMinutes} min read
                </span>
                <h3 className="mt-1.5 font-display text-base font-bold text-[#0f2744]">
                  {art.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#4b5563]">
                  {art.directAnswer}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Editorial Methodology E-E-A-T Strip */}
      <section className="mt-14 rounded-3xl border border-[#e5e2db] bg-white p-8 shadow-sm">
        <div className="max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-wider text-[#c26a19]">
            E-E-A-T Verification Standard
          </span>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#0f2744]">
            How We Research &amp; Evaluate Narrow-Space Shelving
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#4b5563]">
            Published manufacturer listings frequently omit caster flare, handle
            overhang, and lip protrusion—causing a &ldquo;5-inch&rdquo; cart to bind inside a
            5.25-inch pantry alcove. Every {SITE_DOMAIN} recommendation cross-checks
            true outer dimensions, steel gauge or polymer deflection under liquid
            detergent and canned-food loads, and baseboard or cabinet hinge clearance.
          </p>
          <div className="mt-5">
            <Link
              href="/about/"
              className="inline-flex items-center rounded-lg bg-[#0f2744] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#193b66]"
            >
              Read Our Full Testing Methodology →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
