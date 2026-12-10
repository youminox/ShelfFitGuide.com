import Link from "next/link";
import {
  CLUSTERS,
  OWNER_EMAIL,
  OWNER_LOCATION,
  OWNER_NAME,
  SITE_DOMAIN,
} from "@/lib/site";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-[#e5e2db] bg-[#0f2744] text-[#e5e7eb]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-3 md:col-span-1">
            <div className="font-display text-xl font-bold text-white">
              {SITE_DOMAIN}
            </div>
            <p className="text-xs leading-relaxed text-[#cbd5e1]">
              Precision narrow-space shelving calculator and independent buyer&apos;s
              guides for pantry alcoves, closets, laundry room gaps, and irregular
              spaces with baseboards, hinges, or rear hoses.
            </p>
            <p className="text-[11px] text-[#94a3b8]">
              As an Amazon Associate, {SITE_DOMAIN} earns from qualifying purchases
              (US &amp; Spain).
            </p>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#e2a45b]">
              All 12 Shelving Silos &amp; Hubs
            </h3>
            <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-xs sm:grid-cols-2">
              {CLUSTERS.map((cluster) => (
                <li key={cluster.slug}>
                  <Link
                    href={`/${cluster.slug}/`}
                    className="text-[#cbd5e1] transition hover:text-white hover:underline"
                  >
                    {cluster.icon} {cluster.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#e2a45b]">
              Trust, Methodology &amp; Legal
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/about/" className="text-[#cbd5e1] hover:text-white hover:underline">
                  About Us &amp; Editorial Methodology
                </Link>
              </li>
              <li>
                <Link
                  href="/amazon-affiliate-disclosure/"
                  className="text-[#cbd5e1] hover:text-white hover:underline"
                >
                  Amazon Affiliate Disclosure
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy/"
                  className="text-[#cbd5e1] hover:text-white hover:underline"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms-of-service/"
                  className="text-[#cbd5e1] hover:text-white hover:underline"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  href="/legal-notice/"
                  className="text-[#cbd5e1] hover:text-white hover:underline"
                >
                  Legal Notice
                </Link>
              </li>
              <li>
                <Link
                  href="/contact/"
                  className="text-[#cbd5e1] hover:text-white hover:underline"
                >
                  Contact
                </Link>
              </li>
              <li>
                <a
                  href="/sitemap-index.xml"
                  className="text-[#cbd5e1] hover:text-white hover:underline"
                >
                  XML Sitemap Index
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-white/10 pt-6 text-[11px] text-[#94a3b8] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {SITE_DOMAIN} — Owned and operated by{" "}
            {OWNER_NAME}, {OWNER_LOCATION}.
          </p>
          <p>
            Contact:{" "}
            <a
              href={`mailto:${OWNER_EMAIL}`}
              className="text-[#e2a45b] hover:underline"
            >
              {OWNER_EMAIL}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
