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
  title: "Legal Notice",
  description: `Legal ownership and operator identification for ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/legal-notice/` },
};

export default function LegalNoticePage() {
  const gear = getClusterGear("narrow-freestanding-pantry-racks")[0];

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[#0f2744]">
        Legal Notice
      </h1>
      <div className="prose prose-slate mt-6 max-w-none text-sm leading-relaxed text-[#2d3440]">
        <p>
          In accordance with applicable digital publishing transparency
          standards, the ownership and contact details for{" "}
          <strong>{SITE_DOMAIN}</strong> are stated below:
        </p>
        <ul>
          <li>
            <strong>Website:</strong> {SITE_DOMAIN} ({SITE_URL})
          </li>
          <li>
            <strong>Owner / Operator:</strong> {OWNER_NAME}
          </li>
          <li>
            <strong>Domicile:</strong> {OWNER_LOCATION}
          </li>
          <li>
            <strong>Contact Email:</strong>{" "}
            <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>
          </li>
        </ul>
        <p>
          All trademarks, product names, and brand names referenced in shelving
          comparisons are the property of their respective owners and are used
          strictly for comparative identification.
        </p>
      </div>
      {gear ? (
        <AmazonProductCard item={gear} contextLabel="NSF Narrow Pantry Rack" />
      ) : null}
    </div>
  );
}
