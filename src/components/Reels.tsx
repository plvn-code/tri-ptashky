"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { img } from "@/lib/catalog";
import { IconArrow } from "./Icons";
import { useLang } from "@/lib/lang";

export interface Reel {
  src: string;
  poster: string;
  slug: string;
  name: string;
}

/**
 * Vertical reels from the brand's Instagram (muted, looped). Videos load only near the viewport and play only while
 * visible; with reduced motion they stay on the poster frame. Phones: a swipe row; desktop: four columns.
 */
export function Reels({ items }: { items: Reel[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { lp } = useLang();

  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const vids = Array.from(root.querySelectorAll("video"));
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          const v = e.target as HTMLVideoElement;
          if (e.isIntersecting) {
            if (v.preload === "none") v.preload = "auto";
            v.play().catch(() => {});
          } else v.pause();
        }),
      { threshold: 0.35 },
    );
    vids.forEach((v) => io.observe(v));
    return () => io.disconnect();
  }, []);

  return (
    <div className="reels wrap" ref={ref}>
      {items.map((r, i) => (
        <Link key={r.src} href={lp(`/product/${r.slug}`)} className="reel" data-reveal style={{ "--i": i } as React.CSSProperties}>
          <video src={r.src} poster={img(r.poster)} muted loop playsInline preload="none" aria-label={r.name} />
          <span className="reel-cap">
            <span>{r.name}</span>
            <IconArrow />
          </span>
        </Link>
      ))}
    </div>
  );
}
