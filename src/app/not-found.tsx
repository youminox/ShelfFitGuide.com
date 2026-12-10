import Link from "next/link";
import { CLUSTERS } from "@/lib/site";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
      <div className="text-xs font-bold uppercase tracking-wider text-[#c26a19]">
        404 — Page Not Found
      </div>
      <h1 className="mt-2 font-display text-3xl font-bold text-[#0f2744]">
        That Shelf Fit Guide Moved or Does Not Exist
      </h1>
      <p className="mt-3 text-sm text-[#4b5563]">
        Use our Narrow Gap &amp; Shelf Fit Calculator or jump directly into one of our
        12 shelving silos below.
      </p>
      <div className="mt-6">
        <Link
          href="/"
          className="inline-flex rounded-lg bg-[#0f2744] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#193b66]"
        >
          Return to ShelfFitGuide.com Home
        </Link>
      </div>
      <div className="mt-10 grid grid-cols-2 gap-2 text-left text-xs sm:grid-cols-3">
        {CLUSTERS.map((c) => (
          <Link
            key={c.slug}
            href={`/${c.slug}/`}
            className="rounded-lg border border-[#e5e2db] bg-white px-3 py-2 font-medium text-[#0f2744] hover:border-[#c26a19]"
          >
            {c.icon} {c.shortName}
          </Link>
        ))}
      </div>
    </div>
  );
}
