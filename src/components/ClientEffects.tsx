"use client";

import { useEffect, useState } from "react";
import gsap from "gsap";

export default function ClientEffects() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!prefersReduced) {
      const cards = document.querySelectorAll(".reveal-up");
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { y: 12, opacity: 0.92 },
          { y: 0, opacity: 1, duration: 0.45, stagger: 0.04, ease: "power2.out" }
        );
      }
    }

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 z-50 h-0.5 bg-[#c26a19] transition-[width] duration-100"
      style={{ width: `${progress}%` }}
    />
  );
}
