"use client";

import Link from "next/link";
import { useState } from "react";
import { CLUSTERS, SITE_NAME } from "@/lib/site";
import { openChat } from "@/lib/chat-constants";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#e5e2db] bg-[#faf9f6]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0f2744] text-sm font-bold text-[#e2a45b]">
            SF
          </span>
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-[#0f2744]">
              {SITE_NAME}
            </span>
            <span className="hidden text-[11px] font-medium text-[#4b5563] sm:block">
              Narrow Gap & Shelf Fit Calculator
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 text-sm font-medium text-[#1f2937] md:flex">
          <Link href="/#calculator" className="hover:text-[#c26a19]">
            Fit Calculator
          </Link>
          <Link href="/slim-rolling-pantry-carts/" className="hover:text-[#c26a19]">
            Slim Carts
          </Link>
          <Link
            href="/laundry-washer-dryer-gap-organizers/"
            className="hover:text-[#c26a19]"
          >
            Laundry Gaps
          </Link>
          <Link
            href="/narrow-closet-shelving-towers/"
            className="hover:text-[#c26a19]"
          >
            Closet Towers
          </Link>
          <Link
            href="/adjustable-width-tension-shelves/"
            className="hover:text-[#c26a19]"
          >
            Tension Shelves
          </Link>
          <Link href="/about/" className="hover:text-[#c26a19]">
            Methodology
          </Link>
          <button
            type="button"
            onClick={() => openChat()}
            className="rounded-lg bg-[#0f2744] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#193b66]"
          >
            Ask Fit Advisor
          </button>
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          className="rounded-lg border border-[#d6d3cb] px-3 py-1.5 text-sm font-semibold text-[#0f2744] md:hidden"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {menuOpen ? (
        <div className="border-t border-[#e5e2db] bg-white px-4 py-4 md:hidden">
          <div className="grid grid-cols-1 gap-2 text-sm">
            <Link
              href="/#calculator"
              onClick={() => setMenuOpen(false)}
              className="rounded-md px-2 py-1.5 font-semibold text-[#0f2744] hover:bg-[#f3f1ec]"
            >
              Narrow Gap Fit Calculator
            </Link>
            {CLUSTERS.map((c) => (
              <Link
                key={c.slug}
                href={`/${c.slug}/`}
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-2 py-1.5 text-[#374151] hover:bg-[#f3f1ec]"
              >
                {c.icon} {c.shortName}
              </Link>
            ))}
            <Link
              href="/about/"
              onClick={() => setMenuOpen(false)}
              className="rounded-md px-2 py-1.5 font-medium text-[#1f6f5b] hover:bg-[#f3f1ec]"
            >
              About & Research Methodology
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
