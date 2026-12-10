"use client";

import { useEffect, useState } from "react";
import {
  buildAmazonSearchUrl,
  detectUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";

interface AmazonButtonProps {
  queryUS: string;
  queryES?: string;
  label?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export default function AmazonButton({
  queryUS,
  queryES,
  label = "Check Price on Amazon",
  className = "",
  size = "md",
}: AmazonButtonProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("US");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const href = buildAmazonSearchUrl(queryUS, queryES, region);
  const sizeClass =
    size === "sm"
      ? "px-3.5 py-2 text-xs"
      : size === "lg"
      ? "px-6 py-3.5 text-sm"
      : "px-4 py-2.5 text-sm";

  return (
    <a
      href={href}
      target="_blank"
      rel="nofollow sponsored"
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-[#0f2744] font-semibold text-white shadow-sm transition hover:bg-[#193b66] focus:outline-none focus:ring-2 focus:ring-[#c26a19] focus:ring-offset-2 ${sizeClass} ${className}`}
    >
      <span>{label}</span>
      <span className="text-[11px] opacity-80">
        ({region === "ES" ? "Amazon.es" : "Amazon.com"})
      </span>
    </a>
  );
}
