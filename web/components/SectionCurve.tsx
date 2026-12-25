"use client";

import { useRef } from "react";
import { clamp01, useScrollFrame } from "@/lib/scroll";

type Props = {
  /** Colour of the section below the curve. */
  fill: string;
  /** Colour of the section above the curve. Use "transparent" when the curve sits inside that section. */
  above: string;
  /** Colour of the hairline and ribbon. "gold" uses the gold gradient from the design. */
  ribbon: "gold" | (string & {});
  /** Flip the curve left to right. */
  mirror?: boolean;
  /** The hero's curve is positioned over the bottom of the hero. */
  overlay?: boolean;
};

/**
 * One section curve: a hairline, a tapering ribbon and the next section's
 * colour, with paths copied exactly from the design. As the curve enters the
 * window the ribbon rises 16 units and the hairline 34.
 *
 * The colour above the curve is a shape that stops short of the bottom edge, not
 * the SVG's background: where an edge falls between screen pixels, a background
 * there would show as a thin line across the next section.
 */
export function SectionCurve({ fill, above, ribbon, mirror = false, overlay = false }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const hairRef = useRef<SVGPathElement>(null);
  const ribRef = useRef<SVGPathElement>(null);
  // A curve already in view when the page loads has already "entered": keep it finished.
  const settled = useRef<boolean | null>(null);
  const stroke = ribbon === "gold" ? "url(#rib)" : ribbon;

  useScrollFrame(({ vh, still }) => {
    const svg = svgRef.current;
    if (!svg || !hairRef.current || !ribRef.current) return;
    const top = svg.getBoundingClientRect().top;
    if (settled.current === null) settled.current = top < vh;
    else if (top > vh) settled.current = false;
    const p = still || settled.current ? 1 : clamp01((vh - top) / (vh * 0.6));
    ribRef.current.style.transform = `translateY(${16 * (1 - p)}px)`;
    hairRef.current.style.transform = `translateY(${34 * (1 - p)}px)`;
  });

  return (
    <svg
      ref={svgRef}
      className={overlay ? "sweep herosweep" : "sweep"}
      aria-hidden="true"
      viewBox="0 -26 1440 156"
      preserveAspectRatio="none"
      style={{ transform: mirror ? "scaleX(-1)" : undefined }}
    >
      {/* The next section's colour covers all below y 100, so this ends hidden (y 112), short of the edge (y 130). */}
      {above !== "transparent" && <rect x="0" y="-26" width="1440" height="138" fill={above} />}
      <path
        ref={hairRef}
        d="M0 74C400 -36 900 -34 1440 60"
        fill="none"
        stroke={stroke}
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
      <path ref={ribRef} d="M0 90C380 -18 900 -12 1440 73V104L0 116Z" fill={stroke} />
      <path d="M0 100C360 8 900 16 1440 76V134H0Z" fill={fill} />
    </svg>
  );
}
