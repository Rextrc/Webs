import type { SVGProps } from "react";

/**
 * The OLIK wordmark.
 *
 * Drawn, not typeset: a perfect circle, a short-footed L, a plain stem, and a
 * K whose arms float free of its stem. That small gap is the signature of the
 * mark; it survives at favicon size and reads as intentional at billboard size.
 *
 * Geometry is on a 100 unit cap height. `weight` is the stroke in those units.
 */
export function wordmarkGeometry(weight = 7) {
  const t = weight;
  const r = 51; // circle overshoots the cap height by 1 unit each side, optically level
  const diag = t * Math.SQRT2; // horizontal width of a 45 degree arm
  const o = `M${r} ${50 - r}a${r} ${r} 0 1 0 0.0001 0Z M${r} ${50 - r + t}a${r - t} ${r - t} 0 1 1 -0.0001 0Z`;
  const lX = 140;
  const l = `M${lX} 0h${t}v${100 - t}h${60 - t}v${t}H${lX}Z`;
  const iX = 234;
  const i = `M${iX} 0h${t}v100h-${t}Z`;
  const kX = 274;
  const k = `M${kX} 0h${t}v100h-${t}Z`;
  const v = kX + t + 14; // vertex of the floating chevron, 14 units clear of the stem
  const reach = v + 50; // 45 degree arms meet the cap and base lines here
  const chevron = `M${v} 50L${reach} 0h${diag}L${v + diag} 50L${reach + diag} 100h-${diag}Z`;
  return { o, l, i, k, chevron, width: Math.ceil(reach + diag) };
}

type WordmarkProps = SVGProps<SVGSVGElement> & {
  weight?: number;
  title?: string;
};

export function Wordmark({ weight = 7, title = "OLIK", ...props }: WordmarkProps) {
  const g = wordmarkGeometry(weight);
  return (
    <svg
      viewBox={`0 -1.5 ${g.width} 103`}
      fill="currentColor"
      fillRule="evenodd"
      role="img"
      aria-label={title}
      {...props}
    >
      <path d={g.o} />
      <path d={g.l} />
      <path d={g.i} />
      <path d={g.k} />
      <path d={g.chevron} />
    </svg>
  );
}
