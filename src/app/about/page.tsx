import type { Metadata } from "next";
import Link from "next/link";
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
  title: "About Us & Editorial Methodology",
  description:
    "How ShelfFitGuide.com measures irregular narrow spaces, deducts baseboard and hinge clearances, and evaluates narrow shelving and pull-out carts.",
  alternates: { canonical: `${SITE_URL}/about/` },
};

export default function AboutPage() {
  const gear = getClusterGear("slim-rolling-pantry-carts")[0];

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[#0f2744] sm:text-4xl">
        About {SITE_DOMAIN} &amp; Editorial Methodology
      </h1>
      <div className="prose prose-slate mt-6 max-w-none text-sm leading-relaxed text-[#2d3440]">
        <p>
          <strong>{SITE_DOMAIN}</strong> is an independent home-organization and
          space-planning resource dedicated to one frustrating problem: fitting
          adjustable shelves, slim organizers, and pull-out carts into tight,
          irregular household gaps without buying units that bind against
          baseboards, door hinges, or appliance hoses.
        </p>

        <h2 id="methodology">How We Research &amp; Evaluate Products</h2>
        <p>
          Manufacturer product titles routinely round dimensions down or measure
          only the interior basket width rather than the widest exterior point
          (such as caster brackets, pull handles, or side rail screws). Our
          editorial team evaluates shelving systems using four practical criteria:
        </p>
        <ul>
          <li>
            <strong>True Outer Envelope Verification:</strong> We compare
            published width, height, and depth against flange overhang, caster
            flare, and wall-plumb tolerance (minimum 0.25 in for fixed racks and
            0.50 in for rolling pull-out carts).
          </li>
          <li>
            <strong>Obstacle &amp; Trim Compatibility:</strong> Every guide
            explicitly addresses baseboard thickness, quarter-round shoe
            molding, cabinet face-frame hinges, door-swing arcs, and rear
            washer/dryer hoses.
          </li>
          <li>
            <strong>Load Deflection &amp; Material Durability:</strong> We
            distinguish lightweight polypropylene caddies suited for spice jars
            and paper goods from powder-coated steel and NSF chrome wire frames
            rated for 150-oz detergent jugs and bulk canned staples.
          </li>
          <li>
            <strong>Side-by-Side Modularity:</strong> When an opening falls
            between standard widths (such as 11.5 in or 15 in), we calculate
            whether a single wider rack or paired narrow units yield higher
            usable storage.
          </li>
        </ul>

        <h2>Ownership &amp; Editorial Independence</h2>
        <p>
          {SITE_DOMAIN} is owned and operated by{" "}
          <strong>{OWNER_NAME}</strong>, domiciled in{" "}
          <strong>{OWNER_LOCATION}</strong>. For editorial corrections,
          dimension updates, or inquiries, email{" "}
          <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a> or review our{" "}
          <Link href="/amazon-affiliate-disclosure/">
            Amazon Affiliate Disclosure
          </Link>
          .
        </p>
      </div>

      {gear ? (
        <AmazonProductCard
          item={gear}
          contextLabel="Benchmark Narrow Pantry Hardware"
        />
      ) : null}
    </div>
  );
}
