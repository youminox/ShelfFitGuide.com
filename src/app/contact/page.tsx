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
  title: "Contact",
  description: `Contact ${SITE_DOMAIN} and ${OWNER_NAME} for dimension corrections, partnerships, or support.`,
  alternates: { canonical: `${SITE_URL}/contact/` },
};

export default function ContactPage() {
  const gear = getClusterGear("pull-out-cabinet-under-sink-organizers")[0];

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[#0f2744]">
        Contact {SITE_DOMAIN}
      </h1>
      <div className="prose prose-slate mt-6 max-w-none text-sm leading-relaxed text-[#2d3440]">
        <p>
          Have a dimension update for a shelving model, an unusual baseboard or
          hinge layout question, or a legal/editorial inquiry? Reach out
          directly:
        </p>
        <ul>
          <li>
            <strong>Publisher:</strong> {OWNER_NAME}
          </li>
          <li>
            <strong>Location:</strong> {OWNER_LOCATION}
          </li>
          <li>
            <strong>Email:</strong>{" "}
            <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>
          </li>
        </ul>
        <p>
          For instant gap clearance advice, you can also open the{" "}
          <strong>Shelf Fit AI Advisor</strong> button in the bottom-right
          corner of any page.
        </p>
      </div>
      {gear ? (
        <AmazonProductCard item={gear} contextLabel="Under-Sink Pull-Out Pick" />
      ) : null}
    </div>
  );
}
