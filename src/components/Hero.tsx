"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { edImg } from "@/lib/catalog";
import { useLang } from "@/lib/lang";
import { C } from "@/content";

/** 3 slides from src/content.ts (C.hero). Phones: one frame fills the screen; desktop: a triptych per slide. */
const SLIDES = C.hero;
const MS = 6500;

export function Hero() {
  const [i, setI] = useState(0);
  const { t, lp, pick } = useLang();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => setI((v) => (v + 1) % SLIDES.length), MS);
    return () => window.clearTimeout(t);
  }, [i, paused]);

  // swipe on phones
  const [x0, setX0] = useState<number | null>(null);
  const go = (d: number) => setI((v) => (v + d + SLIDES.length) % SLIDES.length);

  return (
    <section
      className="hero wrap"
      aria-label={pick(C.h1)}
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onTouchStart={(e) => setX0(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        setX0(null);
      }}
    >
      <div className="hero-box">
      <div className="hero-stage">
        {SLIDES.map((s, k) => (
          <div key={k} className={`hero-slide${k === i ? " is-on" : ""}`} aria-hidden={k !== i}>
            {s.frames.map((f, n) => (
              <div key={f} className="hero-frame">
                <Image
                  src={edImg(f)}
                  alt={n === 0 ? pick(s.title) : ""}
                  fill
                  priority={k === 0 && n === 0}
                  loading={k === 0 ? "eager" : undefined}
                  sizes={n === 0 ? "(max-width: 760px) 100vw, 34vw" : "(max-width: 760px) 1px, 34vw"}
                  quality={85}
                  className="hero-img"
                />
              </div>
            ))}
          </div>
        ))}
        <div className="hero-shade" />
      </div>

      <div className="hero-copy">
        <h1 className="sr-only">{pick(C.h1)}</h1>
        <div key={i} className="hero-text">
          <p className="hero-kicker">{pick(SLIDES[i].kicker)}</p>
          <p className="hero-title">{pick(SLIDES[i].title)}</p>
          <Link href={lp(SLIDES[i].href)} className="hero-cta">
            {pick(SLIDES[i].cta)}
          </Link>
        </div>
      </div>
      <button className="hero-arr is-prev" aria-label={t("Назад", "Артқа")} onClick={() => go(-1)}>
        <svg viewBox="0 0 40 12" aria-hidden><path d="M39 6H1m5-5L1 6l5 5" fill="none" stroke="currentColor" strokeWidth="1" /></svg>
      </button>
      <button className="hero-arr is-next" aria-label={t("Далее", "Әрі қарай")} onClick={() => go(1)}>
        <svg viewBox="0 0 40 12" aria-hidden><path d="M1 6h38m-5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1" /></svg>
      </button>
      </div>
      <div className="hero-dots" role="tablist" aria-label={t("Слайды", "Слайдтар")}>
        {SLIDES.map((s, k) => (
          <button key={k} role="tab" aria-selected={k === i} aria-label={pick(s.title)} className={k === i ? "is-on" : ""} onClick={() => setI(k)} style={{ "--ms": `${MS}ms` } as React.CSSProperties}>
            <i key={k === i ? `on-${i}` : "off"} />
          </button>
        ))}
      </div>
    </section>
  );
}
