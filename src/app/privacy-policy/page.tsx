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
  title: "Privacy Policy",
  description: `Privacy Policy for ${SITE_DOMAIN}, operated by ${OWNER_NAME}.`,
  alternates: { canonical: `${SITE_URL}/privacy-policy/` },
};

export default function PrivacyPolicyPage() {
  const gear = getClusterGear("narrow-closet-shelving-towers")[0];

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[#0f2744]">
        Privacy Policy
      </h1>
      <div className="prose prose-slate mt-6 max-w-none text-sm leading-relaxed text-[#2d3440]">
        <p>
          This Privacy Policy describes how <strong>{SITE_DOMAIN}</strong>{" "}
          (owned and operated by <strong>{OWNER_NAME}</strong>, domiciled in{" "}
          <strong>{OWNER_LOCATION}</strong>) collects, uses, and protects
          information when you visit {SITE_URL}.
        </p>
        <h2>1. Information We Collect</h2>
        <p>
          The Narrow Gap &amp; Shelf Fit Calculator runs directly in your
          browser and does not require account registration. If you choose to
          use our optional online AI Shelf Fit Advisor chat, your chat messages
          and a randomized anonymous session identifier are stored securely so
          we can answer your questions and improve recommendation accuracy.
        </p>
        <h2>2. Cookies, Advertising &amp; Affiliate Links</h2>
        <p>
          {SITE_DOMAIN} uses Google AdSense to display advertisements and
          participates in the Amazon Services LLC Associates Program and Amazon
          EU Associates Programme. Third-party vendors, including Google and
          Amazon, may use cookies to serve relevant ads or attribute qualifying
          purchases made after clicking an affiliate link.
        </p>
        <h2>3. Your Privacy Rights &amp; Contact</h2>
        <p>
          You may request access to or deletion of any chat data associated with
          your session, or ask privacy questions at any time by contacting{" "}
          <strong>{OWNER_NAME}</strong> at{" "}
          <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>.
        </p>
      </div>
      {gear ? (
        <AmazonProductCard item={gear} contextLabel="Popular Closet Gap Hardware" />
      ) : null}
    </div>
  );
}
