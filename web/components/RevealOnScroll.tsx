"use client";

import { useEffect } from "react";
import { REVEAL_SELECTOR } from "@/lib/reveal";

const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";
const STEP_MS = 160;

/**
 * Glides each reveal into place once its top has come 12% of the way up the
 * screen: 1.5s to fade in, 1.8s to move, 160ms later per step of --i. Each
 * plays once. The hidden start is in app/globals.css; the glide is a Web
 * Animation that holds its end, so the page's markup is never changed and
 * React, which may still be hydrating that part of the page, has nothing to
 * disagree with. Rendered once, in the root layout; it also picks up elements
 * that arrive later, with client navigation or streaming.
 */
export function RevealOnScroll() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.hasAttribute("data-reveal")) return;
    (window as Window & { __kairosReveal?: boolean }).__kairosReveal = true;

    const reveal = (el: Element) => {
      const delay = (parseFloat(getComputedStyle(el).getPropertyValue("--i")) || 0) * STEP_MS;
      const timing = { delay, easing: EASE, fill: "forwards" as const };
      el.animate({ opacity: 1 }, { ...timing, duration: 1500 });
      el.animate({ translate: "0 0", scale: "1" }, { ...timing, duration: 1800 });
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          io.unobserve(entry.target);
          reveal(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    const watched = new WeakSet<Element>();
    const scan = () => {
      for (const el of document.querySelectorAll(REVEAL_SELECTOR)) {
        if (watched.has(el)) continue;
        watched.add(el);
        io.observe(el);
      }
    };
    scan();

    let frame = 0;
    const mo = new MutationObserver(() => {
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          scan();
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
