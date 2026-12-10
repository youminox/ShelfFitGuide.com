import type { Metadata } from "next";
import AmazonProductCard from "@/components/AmazonProductCard";
import { getClusterGear } from "@/lib/amazon";
import {
  OWNER_EMAIL,
  OWNER_LOCATION,
  OWNER_NAME,
  SITE_DOMAIN,
  SITE_URL,
} from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of Service governing the use of ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/terms-of-service/` },
};

export default function TermsOfServicePage() {
  const gear = getClusterGear("adjustable-width-tension-shelves")[0];

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[#0f2744]">
        Terms of Service
      </h1>
      <div className="prose prose-slate mt-6 max-w-none text-sm leading-relaxed text-[#2d3440]">
        <p>
          By accessing <strong>{SITE_DOMAIN}</strong>, owned and operated by{" "}
          <strong>{OWNER_NAME}</strong> ({OWNER_LOCATION}), you agree to these
          Terms of Service.
        </p>
        <h2>1. Informational &amp; Measurement Disclaimer</h2>
        <p>
          All dimension calculations, obstacle clearance estimates, weight
          ratings, and shelving comparisons on {SITE_DOMAIN} are provided for
          informational and planning purposes. Always verify final product
          specifications on the retailer&apos;s listing and re-measure your wall
          opening at top, middle, and floor height before ordering or drilling.
        </p>
        <h2>2. Third-Party Retailers</h2>
        <p>
          Product pricing, stock availability, shipping, and warranties are
          handled exclusively by third-party retailers such as Amazon.com and
          Amazon.es. {SITE_DOMAIN} does not sell, ship, or manufacture physical
          shelving products directly.
        </p>
        <h2>3. Intellectual Property &amp; Contact</h2>
        <p>
          All original text, calculator logic, and site assets are copyright{" "}
          {OWNER_NAME}. Questions regarding these terms may be directed to{" "}
          <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>.
        </p>
      </div>
      {gear ? (
        <AmazonProductCard item={gear} contextLabel="No-Drill Tension Shelving" />
      ) : null}
    </div>
  );
}
