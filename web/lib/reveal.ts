import type { CSSProperties } from "react";

/**
 * Order of an element in a row of scroll reveals (see "Scroll reveals" in
 * app/globals.css): each step starts 40px and ends 60px of scrolling later.
 */
export function stagger(i: number): CSSProperties {
  return { "--i": i } as CSSProperties;
}
