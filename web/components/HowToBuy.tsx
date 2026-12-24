"use client";

import { useRef, useState } from "react";
import { useScrollFrame } from "@/lib/scroll";
import { stagger } from "@/lib/reveal";
import { Icon, type IconName } from "./Icon";

const STEPS: { title: string; text: string; icon: IconName }[] = [
  {
    title: "Tell us your goal",
    text: "Say whether you want to build, live or invest, and we match you to an estate.",
    icon: "goal",
  },
  {
    title: "Inspect the land",
    text: "Visit the site with our team and see the exact location for yourself.",
    icon: "map",
  },
  {
    title: "Check the documents",
    text: "Go through the title documents. Verification is finished before allocation.",
    icon: "doc",
  },
  {
    title: "Receive your plot",
    text: "Your plot is allocated to you once the documents are settled.",
    icon: "key",
  },
];

const TOOTH_HEIGHTS = [94, 74, 108, 84];

export function HowToBuy() {
  const [step, setStep] = useState(3);
  const gridRef = useRef<HTMLDivElement>(null);
  const lastScrollStep = useRef<number | null>(null);

  // On phones the key sticks under the menu bar and each step cuts its tooth as it scrolls past.
  useScrollFrame(({ vw, vh }) => {
    if (vw > 640 || !gridRef.current) {
      lastScrollStep.current = null;
      return;
    }
    let next = 0;
    gridRef.current.querySelectorAll<HTMLElement>("[data-step]").forEach((b, i) => {
      if (b.getBoundingClientRect().top < vh * 0.6) next = i;
    });
    if (next !== lastScrollStep.current) {
      lastScrollStep.current = next;
      setStep(next);
    }
  });

  return (
    <section id="buying" className="overflow-clip bg-navy pt-[72px] pb-20 text-white max-sm:py-14">
      <div className="mx-auto max-w-page px-6 max-sm:px-5">
        <h2 className="rv-left display relative m-0 mb-[52px] text-[clamp(36px,4.4vw,62px)] leading-[1.05] text-white max-sm:z-[3] max-sm:mb-0">
          Four steps cut your key
        </h2>
        <svg
          className="keyart rv-key mb-9 block h-auto w-full"
          role="img"
          aria-label={`A key with ${step + 1} of 4 teeth cut`}
          viewBox="0 0 1232 250"
        >
          {STEPS.map((_, i) => {
            const h = i <= step ? TOOTH_HEIGHTS[i] : 30;
            return (
              <rect
                key={i}
                x={330 + i * 205}
                y="120"
                width="120"
                height={h}
                rx="18"
                fill={i === step ? "#E5BB63" : "#FFFFFF"}
                style={{
                  height: h,
                  transition: "height .5s cubic-bezier(.2,.8,.2,1), fill .3s",
                }}
              />
            );
          })}
          <path
            d="M222 82L1154.0 82.0Q1180 82 1200.6 97.9L1214.6 108.6Q1232 122 1218.9 139.7L1214.7 145.5Q1204 160 1186.0 160.0L222 160Z"
            fill="#FFFFFF"
          />
          <path
            fillRule="evenodd"
            fill="url(#kg)"
            d="M125 0a125 125 0 1 0 0 250a125 125 0 1 0 0-250zM85 80a45 45 0 1 1 0 90a45 45 0 1 1 0-90z"
          />
          <rect x="262" y="108" width="880" height="6" rx="3" fill="#BB8A2F" />
        </svg>
        <div ref={gridRef} className="grid grid-cols-4 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {STEPS.map((t, i) => {
            const on = i === step;
            return (
              <button
                key={t.title}
                type="button"
                data-step={i}
                style={stagger(i)}
                aria-pressed={on}
                onClick={() => setStep(i)}
                className={`rv flex flex-col justify-start gap-3 rounded-[30px] border-[1.5px] border-solid p-6 text-left transition-[background-color,color] duration-[350ms] ${
                  on ? "border-gold bg-gold text-navy" : "border-navy-line bg-transparent text-white"
                }`}
              >
                <span
                  className={`flex size-[54px] items-center justify-center rounded-full text-gold ${
                    on ? "bg-navy" : "bg-navy-raised"
                  }`}
                >
                  <Icon name={t.icon} size={26} />
                </span>
                <span className="display text-[25px] leading-[1.2] tracking-[-0.02em]">
                  {i + 1}. {t.title}
                </span>
                <span className="leading-[1.55]">{t.text}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
