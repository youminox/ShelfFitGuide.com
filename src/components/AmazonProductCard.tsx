"use client";

import AmazonButton from "./AmazonButton";
import type { AmazonGearItem } from "@/lib/amazon";

interface AmazonProductCardProps {
  item: AmazonGearItem;
  contextLabel?: string;
}

export default function AmazonProductCard({
  item,
  contextLabel = "Editor-Verified Narrow Space Hardware",
}: AmazonProductCardProps) {
  return (
    <aside className="my-8 rounded-2xl border border-[#e5e2db] bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0ede6] pb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#1f6f5b]">
          {contextLabel}
        </span>
        <span className="rounded-full bg-[#fdf3e7] px-3 py-1 text-xs font-semibold text-[#9a4f0f]">
          {item.badge}
        </span>
      </div>

      <div className="mt-4 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <h3 className="font-display text-lg font-bold text-[#14181f]">
            {item.title}
          </h3>
          <p className="text-sm text-[#4b5563]">{item.subtitle}</p>
          <ul className="mt-2 space-y-1 text-xs text-[#374151]">
            {item.specs.map((spec) => (
              <li key={spec} className="flex items-start gap-2">
                <span className="mt-0.5 text-[#1f6f5b]">✓</span>
                <span>{spec}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="shrink-0">
          <AmazonButton
            queryUS={item.queryUS}
            queryES={item.queryES}
            label={item.ctaLabel}
            size="md"
          />
          <p className="mt-2 text-center text-[11px] text-[#6b7280]">
            Affiliate link · Auto-routes US / Spain
          </p>
        </div>
      </div>
    </aside>
  );
}
