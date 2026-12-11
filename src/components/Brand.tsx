import { site } from "@/lib/site";

/**
 * The brand mark. Default: a typographic wordmark (light, widely tracked capitals — the onebyone look).
 * If site.logo points to an alpha PNG in /public/brand, it is used as a CSS mask so it takes currentColor.
 */
export function Wordmark({ className = "" }: { className?: string }) {
  if (site.logo) return <span className={`logo ${className}`} role="img" aria-label={site.name} style={{ "--logo": `url(${site.logo})` } as React.CSSProperties} />;
  return (
    <span className={`logo logo-text ${className}`} aria-label={site.name} style={{ "--n": site.logoText.length } as React.CSSProperties}>
      {site.logoText}
    </span>
  );
}
