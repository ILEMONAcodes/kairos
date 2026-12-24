"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/scroll";
import { stagger } from "@/lib/reveal";
import { Icon, type IconName } from "./Icon";

export type Stat = { value: number; suffix?: string; label: string; icon: IconName };

/**
 * The three stat cards. The real numbers are in the server HTML; once the
 * cards are first seen they count up from 0 over 1.1s.
 */
export function Stats({ stats }: { stats: Stat[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !("IntersectionObserver" in window)) return;
    // Cards already on screen keep their numbers; only unseen cards count up.
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    let raf = 0;
    const reset = requestAnimationFrame(() => setProgress(0));
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (t: number) => {
          const p = Math.min(1, (t - t0) / 1100);
          setProgress(p);
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(reset);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className="grid grid-cols-3 gap-3.5 max-sm:gap-2">
      {stats.map((s, i) => {
        const shown = Math.round(s.value * progress);
        return (
          <div
            key={s.label}
            style={stagger(i)}
            className="rv grid content-start gap-2.5 rounded-card bg-pale p-[22px] text-navy max-sm:rounded-[22px] max-sm:px-3 max-sm:py-4 max-sm:text-[15px]"
          >
            <span className="flex size-[46px] flex-none items-center justify-center rounded-full bg-gold-pale text-gold-deep">
              <Icon name={s.icon} size={21} />
            </span>
            <div className="display text-[54px] leading-none max-sm:text-[44px]">
              {/* Screen readers always get the real number, never the counting one. */}
              <span aria-hidden="true">
                {shown}
                {s.suffix}
              </span>
              <span className="sr-only">
                {s.value}
                {s.suffix}
              </span>
            </div>
            <div className="leading-[1.35]">{s.label}</div>
          </div>
        );
      })}
    </div>
  );
}
