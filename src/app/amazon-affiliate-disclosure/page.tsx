import type { Metadata } from "next";
import AmazonProductCard from "@/components/AmazonProductCard";
import { AMAZON_TAG_ES, AMAZON_TAG_US, getClusterGear } from "@/lib/amazon";
import {
  OWNER_EMAIL,
  OWNER_LOCATION,
  OWNER_NAME,
  SITE_DOMAIN,
  SITE_URL,
} from "@/lib/site";

export const metadata: Metadata = {
  title: "Amazon Affiliate Disclosure",
  description: `Official Amazon Associates affiliate disclosure for ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/amazon-affiliate-disclosure/` },
};

export default function AffiliateDisclosurePage() {
  const gear = getClusterGear("laundry-washer-dryer-gap-organizers")[0];

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[#0f2744]">
        Amazon Affiliate Disclosure
      </h1>
      <div className="prose prose-slate mt-6 max-w-none text-sm leading-relaxed text-[#2d3440]">
        <p className="rounded-xl border border-[#e5e2db] bg-white p-4 font-semibold text-[#0f2744]">
          As an Amazon Associate, {SITE_DOMAIN} earns from qualifying purchases.
        </p>
        <p>
          <strong>{SITE_DOMAIN}</strong>, owned and operated by{" "}
          <strong>{OWNER_NAME}</strong> ({OWNER_LOCATION}), is a participant in
          the Amazon Services LLC Associates Program (United States, tracking ID{" "}
          <code>{AMAZON_TAG_US}</code>) and the Amazon EU Associates Programme
          (Spain, tracking ID <code>{AMAZON_TAG_ES}</code>), affiliate
          advertising programs designed to provide a means for sites to earn
          advertising fees by advertising and linking to Amazon.com and
          Amazon.es.
        </p>
        <h2>How Affiliate Links Work</h2>
        <p>
          When you click a product button or comparison link on {SITE_DOMAIN},
          your browser is routed to the appropriate Amazon storefront with{" "}
          <code>rel=&quot;nofollow sponsored&quot;</code>. Qualifying purchases
          generate a small commission at zero additional cost to you. Product
          prices and availability are accurate as of the time checked on Amazon
          and are subject to change.
        </p>
        <p>
          For any disclosure questions, contact{" "}
          <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>.
        </p>
      </div>
      {gear ? (
        <AmazonProductCard item={gear} contextLabel="Featured Laundry Gap Pick" />
      ) : null}
    </div>
  );
}
