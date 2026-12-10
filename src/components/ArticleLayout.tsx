import Link from "next/link";
import AmazonButton from "./AmazonButton";
import AmazonProductCard from "./AmazonProductCard";
import type { ArticleData } from "@/lib/articles";
import { getClusterGear } from "@/lib/amazon";
import { CLUSTER_MAP, SITE_DOMAIN, SITE_URL } from "@/lib/site";

interface ArticleLayoutProps {
  article: ArticleData;
  relatedArticles: ArticleData[];
}

export default function ArticleLayout({
  article,
  relatedArticles,
}: ArticleLayoutProps) {
  const clusterMeta = CLUSTER_MAP[article.cluster];
  const clusterName = clusterMeta?.name || article.cluster;
  const canonicalUrl = `${SITE_URL}/${article.cluster}/${article.slug}/`;
  const clusterGear = getClusterGear(article.cluster);
  const isTransactional = article.type === "transactional";

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.metaDescription,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    inLanguage: "en-US",
    mainEntityOfPage: canonicalUrl,
    author: {
      "@type": "Organization",
      name: `${SITE_DOMAIN} Space-Planning Editorial Team`,
      url: `${SITE_URL}/about/`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_DOMAIN,
      url: `${SITE_URL}/`,
    },
    ...(isTransactional && article.imagePath
      ? { image: [`${SITE_URL}${article.imagePath}`] }
      : {}),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: clusterName,
        item: `${SITE_URL}/${article.cluster}/`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: canonicalUrl,
      },
    ],
  };

  const faqJsonLd =
    article.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: article.faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: f.answer,
            },
          })),
        }
      : null;

  const itemListJsonLd =
    isTransactional && article.products && article.products.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: article.title,
          itemListElement: article.products.map((p, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: p.name,
            description: p.summary,
          })),
        }
      : null;

  const tocItems: Array<{ id: string; label: string }> = [
    ...(isTransactional && article.products && article.products.length > 0
      ? [
          { id: "quick-comparison", label: "Quick Spec Comparison" },
          { id: "product-reviews", label: "Tested Product Reviews" },
        ]
      : []),
    ...article.sections.map((s) => ({ id: s.id, label: s.heading })),
    ...(article.buyersGuide
      ? [{ id: "buyers-guide", label: article.buyersGuide.heading }]
      : []),
    { id: "faq", label: "Frequently Asked Questions" },
  ];

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {faqJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      ) : null}
      {itemListJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
        />
      ) : null}

      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[#4b5563]"
      >
        <Link href="/" className="hover:text-[#0f2744] hover:underline">
          Home
        </Link>
        <span>/</span>
        <Link
          href={`/${article.cluster}/`}
          className="hover:text-[#0f2744] hover:underline"
        >
          {clusterName}
        </Link>
        <span>/</span>
        <span className="font-medium text-[#14181f]">{article.title}</span>
      </nav>

      {/* Affiliate Transparency Disclosure near top */}
      <div className="mb-6 rounded-xl border border-[#e5e2db] bg-white px-4 py-2.5 text-xs text-[#4b5563]">
        <strong>Editorial &amp; Affiliate Disclosure:</strong> {SITE_DOMAIN} is
        reader-supported. When you buy narrow shelving or organizers through Amazon
        links on this page, we may earn an affiliate commission at no extra cost to
        you.{" "}
        <Link
          href="/amazon-affiliate-disclosure/"
          className="font-semibold text-[#0f2744] underline"
        >
          Learn more
        </Link>
        .
      </div>

      {/* Article Header */}
      <header className="border-b border-[#e5e2db] pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-[#0f2744] px-3 py-1 font-semibold text-white">
            {isTransactional ? "Buyer's Guide & Review" : "Measurement & Fit Guide"}
          </span>
          <span className="rounded-full bg-[#fdf3e7] px-3 py-1 font-semibold text-[#9a4f0f]">
            {clusterMeta?.shortName || article.cluster}
          </span>
          <span className="text-[#6b7280]">
            Updated {article.updatedAt} · {article.readTimeMinutes} min read ·{" "}
            {article.wordCount.toLocaleString()} words
          </span>
        </div>

        <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-[#0f2744] sm:text-4xl">
          {article.title}
        </h1>

        {/* Direct 50-60 word Featured Snippet / AI Overview Answer */}
        <div className="mt-5 rounded-2xl border-l-4 border-[#c26a19] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#c26a19]">
            Direct Fit Answer
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-[#1f2937]">
            {article.directAnswer}
          </p>
        </div>

        {/* Author / Editorial E-E-A-T Box */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#4b5563]">
          <div>
            Reviewed by{" "}
            <Link
              href="/about/"
              className="font-semibold text-[#0f2744] hover:underline"
            >
              ShelfFitGuide Space-Planning Editorial Team
            </Link>{" "}
            ·{" "}
            <Link href="/about/#methodology" className="text-[#1f6f5b] hover:underline">
              How We Research &amp; Evaluate Products
            </Link>
          </div>
          <Link
            href="/#calculator"
            className="font-semibold text-[#c26a19] hover:underline"
          >
            Check Your Gap in the Fit Calculator →
          </Link>
        </div>
      </header>

      {/* Transactional Above-the-Fold Quick Comparison Table + Realistic WebP Photo */}
      {isTransactional && article.products && article.products.length > 0 ? (
        <section id="quick-comparison" className="mt-8">
          <h2 className="font-display text-2xl font-bold text-[#0f2744]">
            Quick Comparison: Verified Outer Dimensions &amp; Clearance
          </h2>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-[#e5e2db] bg-white shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0f2744] text-white">
                <tr>
                  <th className="px-4 py-3 font-semibold">Model &amp; Pick</th>
                  <th className="px-4 py-3 font-semibold">Outer W × D × H</th>
                  <th className="px-4 py-3 font-semibold">Load Rating</th>
                  <th className="px-4 py-3 font-semibold">Obstacle Fit</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0ede6]">
                {article.products.map((p) => (
                  <tr key={p.name} className="hover:bg-[#faf9f6]">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#14181f]">{p.name}</div>
                      <div className="text-[11px] font-medium text-[#1f6f5b]">
                        {p.badge}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#374151]">
                      {p.exteriorDimensions}
                    </td>
                    <td className="px-4 py-3 text-[#374151]">{p.loadCapacity}</td>
                    <td className="px-4 py-3 text-[#374151]">
                      {p.obstacleClearance}
                    </td>
                    <td className="px-4 py-3">
                      <AmazonButton
                        queryUS={p.queryUS}
                        queryES={p.queryES}
                        label="View"
                        size="sm"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* Realistic WebP Photo ONLY for Transactional Articles (< 100 KB, explicit width/height for CLS = 0) */}
      {isTransactional && article.imagePath ? (
        <figure className="mt-8 overflow-hidden rounded-2xl border border-[#e5e2db] bg-white shadow-sm">
          <img
            src={article.imagePath}
            alt={article.imageAlt || article.title}
            width={960}
            height={640}
            loading="eager"
            className="h-auto w-full object-cover"
          />
          <figcaption className="border-t border-[#f0ede6] px-4 py-2.5 text-xs text-[#6b7280]">
            {article.imageAlt || article.title}
          </figcaption>
        </figure>
      ) : null}

      {/* Jump-Link Table of Contents */}
      <nav
        aria-label="Table of Contents"
        className="mt-8 rounded-2xl border border-[#e5e2db] bg-white p-5"
      >
        <div className="text-xs font-bold uppercase tracking-wider text-[#0f2744]">
          On This Page
        </div>
        <ol className="mt-3 grid grid-cols-1 gap-1.5 text-sm sm:grid-cols-2">
          {tocItems.map((item, i) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="text-[#374151] hover:text-[#c26a19] hover:underline"
              >
                {i + 1}. {item.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {/* Detailed Transactional Product Reviews */}
      {isTransactional && article.products && article.products.length > 0 ? (
        <section id="product-reviews" className="mt-10 space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#0f2744]">
            Detailed Product Reviews &amp; Clearance Breakdown
          </h2>

          {article.products.map((p, index) => (
            <div
              key={p.name}
              className="rounded-2xl border border-[#e5e2db] bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#c26a19]">
                  Pick #{index + 1} · {p.badge}
                </span>
                <span className="rounded-full bg-[#f3f1ec] px-3 py-1 text-xs font-semibold text-[#374151]">
                  {p.priceTier}
                </span>
              </div>

              <h3 className="mt-2 font-display text-xl font-bold text-[#0f2744]">
                {p.name}
              </h3>

              <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#faf9f6] p-3 text-xs sm:grid-cols-4">
                <div>
                  <span className="block text-[10px] uppercase text-[#6b7280]">
                    Outer Size
                  </span>
                  <strong className="text-[#14181f]">{p.exteriorDimensions}</strong>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-[#6b7280]">
                    Capacity
                  </span>
                  <strong className="text-[#14181f]">{p.loadCapacity}</strong>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-[#6b7280]">
                    Build
                  </span>
                  <strong className="text-[#14181f]">{p.material}</strong>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-[#6b7280]">
                    Best For
                  </span>
                  <strong className="text-[#14181f]">{p.bestFor}</strong>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#374151]">
                {p.summary}
              </p>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-[#f0faf6] p-3.5 text-xs">
                  <div className="font-bold text-[#1f6f5b]">Pros</div>
                  <ul className="mt-1.5 space-y-1 text-[#1f2937]">
                    {p.pros.map((pro) => (
                      <li key={pro}>+ {pro}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl bg-[#fef4f2] p-3.5 text-xs">
                  <div className="font-bold text-[#b42318]">Cons</div>
                  <ul className="mt-1.5 space-y-1 text-[#1f2937]">
                    {p.cons.map((con) => (
                      <li key={con}>− {con}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-5">
                <AmazonButton
                  queryUS={p.queryUS}
                  queryES={p.queryES}
                  label={`Check ${p.name} on Amazon`}
                />
              </div>
            </div>
          ))}
        </section>
      ) : null}

      {/* Core Editorial / Technical Sections */}
      <div className="mt-10 space-y-8">
        {article.sections.map((section, idx) => (
          <section key={section.id} id={section.id} className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#0f2744]">
              {section.heading}
            </h2>
            {section.paragraphs.map((para, pIdx) => (
              <p
                key={pIdx}
                className="text-base leading-relaxed text-[#2d3440]"
              >
                {para}
              </p>
            ))}
            {section.bullets && section.bullets.length > 0 ? (
              <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#2d3440]">
                {section.bullets.map((b, bIdx) => (
                  <li key={bIdx}>{b}</li>
                ))}
              </ul>
            ) : null}

            {/* Inject Technical Comparison Table after Section 2 */}
            {idx === 1 && article.comparisonTable ? (
              <div className="my-6 overflow-x-auto rounded-2xl border border-[#e5e2db] bg-white shadow-sm">
                <table className="w-full text-left text-xs">
                  <caption className="border-b border-[#f0ede6] bg-[#faf9f6] px-4 py-2.5 text-left font-semibold text-[#0f2744]">
                    {article.comparisonTable.caption}
                  </caption>
                  <thead className="bg-[#0f2744] text-white">
                    <tr>
                      {article.comparisonTable.headers.map((h) => (
                        <th key={h} className="px-4 py-3 font-semibold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0ede6]">
                    {article.comparisonTable.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-[#faf9f6]">
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className="px-4 py-3 text-[#374151]"
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </section>
        ))}
      </div>

      {/* Contextual Amazon Product Card (present on 100% of informational & transactional pages) */}
      {clusterGear[0] ? (
        <AmazonProductCard
          item={clusterGear[0]}
          contextLabel={`Recommended for ${article.amazonProductFocus}`}
        />
      ) : null}

      {/* Transactional Buyer's Guide */}
      {article.buyersGuide ? (
        <section
          id="buyers-guide"
          className="mt-10 rounded-2xl border border-[#e5e2db] bg-white p-6 shadow-sm"
        >
          <h2 className="font-display text-2xl font-bold text-[#0f2744]">
            {article.buyersGuide.heading}
          </h2>
          <div className="mt-4 space-y-3">
            {article.buyersGuide.paragraphs.map((p, idx) => (
              <p key={idx} className="text-sm leading-relaxed text-[#374151]">
                {p}
              </p>
            ))}
          </div>
        </section>
      ) : null}

      {/* FAQs */}
      {article.faqs.length > 0 ? (
        <section id="faq" className="mt-10">
          <h2 className="font-display text-2xl font-bold text-[#0f2744]">
            Frequently Asked Questions
          </h2>
          <div className="mt-4 space-y-4">
            {article.faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-2xl border border-[#e5e2db] bg-white p-5"
              >
                <h3 className="font-display text-base font-bold text-[#0f2744]">
                  {faq.question}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#374151]">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Cross-Cluster Internal Links (Zero Orphan Pages) */}
      {relatedArticles.length > 0 ? (
        <section className="mt-12 border-t border-[#e5e2db] pt-8">
          <h2 className="font-display text-xl font-bold text-[#0f2744]">
            Related Narrow-Space Guides in {clusterMeta?.shortName || clusterName}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {relatedArticles.map((rel) => (
              <Link
                key={rel.slug}
                href={`/${rel.cluster}/${rel.slug}/`}
                className="rounded-2xl border border-[#e5e2db] bg-white p-4 transition hover:border-[#c26a19] hover:shadow-sm"
              >
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1f6f5b]">
                  {rel.type === "transactional"
                    ? "Product Comparison"
                    : "Measurement Guide"}
                </span>
                <div className="mt-1 font-display text-base font-bold text-[#0f2744]">
                  {rel.title}
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-[#4b5563]">
                  {rel.metaDescription}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
