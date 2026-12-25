import type { CSSProperties } from "react";

/** Elements that glide into place as they come up the screen (components/RevealOnScroll.tsx). */
export const REVEAL_SELECTOR = ".rv, .rv-left, .rv-right, .rv-zoom, .rv-key";

/**
 * Order of an element in a row of reveals: each step starts 160ms after the
 * one before, so cards in a row arrive one after another.
 */
export function stagger(i: number): CSSProperties {
  return { "--i": i } as CSSProperties;
}

/**
 * Runs inline in <head>, before the first paint. It marks the page
 * `data-reveal`, which starts the reveals hidden, but only where they will
 * play: not with reduced motion, and not without IntersectionObserver. If
 * RevealOnScroll has not started within 6 seconds (a slow or failed script),
 * it takes the mark off again, so nothing stays hidden.
 */
export const REVEAL_BOOT = `(function(){var d=document.documentElement;if(!("IntersectionObserver"in window)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.setAttribute("data-reveal","");setTimeout(function(){if(!window.__kairosReveal)d.removeAttribute("data-reveal")},6000)})()`;
