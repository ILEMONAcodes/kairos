"use client";

import { useState } from "react";
import { stagger } from "@/lib/reveal";

type Size = 150 | 300 | 450;

const PLOTS: Record<Size, { w: number; h: number; note: string }> = {
  150: { w: 15, h: 10, note: "Available at PrimeCity Ilorin, our smallest plot size." },
  300: {
    w: 20,
    h: 15,
    note: "Within the range at PrimeCity Ilorin, and the smallest size at Àbíké Garden.",
  },
  450: {
    w: 30,
    h: 15,
    note: "The largest plot size, available at both PrimeCity Ilorin and Àbíké Garden.",
  },
};

const SIZES: Size[] = [150, 300, 450];

export function PlotSizes() {
  const [size, setSize] = useState<Size>(300);
  const plot = PLOTS[size];

  return (
    <section id="sizes" className="on-gold px-6 max-sm:px-2.5">
      {/* overflow-clip, not overflow-hidden: a hidden overflow would make the panel the
          scroll container the slide-ins inside it measure against, and they would never move. */}
      <div className="mx-auto flex max-w-panel flex-wrap overflow-clip rounded-panel bg-gold text-navy">
        <div className="sz1 box-border min-w-0 flex-[1_1_340px] self-center py-16 pr-10 pl-14 max-lg:px-7 max-lg:py-12 max-sm:px-6 max-sm:pt-9 max-sm:pb-6">
          <h2 className="rv-left display m-0 mb-4 text-[clamp(36px,4.4vw,62px)] leading-[1.05] text-navy">
            How big is your plot, really?
          </h2>
          <p style={stagger(1)} className="rv-left m-0 mb-[30px] max-w-[420px] text-navy max-sm:mb-[22px] max-sm:text-[17px]">
            Pick a size to see it drawn to scale beside a parked car.
          </p>
          <div
            role="group"
            aria-label="Plot size"
            style={stagger(2)}
            className="rv mb-8 flex flex-wrap gap-2.5 max-lg:grid max-lg:grid-cols-3 max-sm:mb-[22px] max-sm:gap-2"
          >
            {SIZES.map((v) => {
              const on = v === size;
              return (
                <button
                  key={v}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setSize(v)}
                  className={`min-h-[54px] rounded-full border-2 border-solid border-navy px-6 text-[17px] font-bold max-lg:px-0 max-lg:text-[16px] ${
                    on ? "bg-navy text-white" : "bg-transparent text-navy"
                  }`}
                >
                  {v} sqm
                </button>
              );
            })}
          </div>
          <p
            aria-live="polite"
            style={stagger(3)}
            className="rv m-0 min-h-[84px] max-w-[420px] text-[19px] leading-[1.45] font-semibold max-sm:min-h-0 max-sm:text-[17px]"
          >
            {plot.note}
          </p>
        </div>
        <div className="sz2 rv-right m-3.5 box-border flex min-w-0 flex-[1.3_1_340px] flex-col justify-center gap-5 rounded-[32px] bg-navy px-[clamp(24px,5vw,72px)] py-14 max-sm:mx-2.5 max-sm:mt-0 max-sm:mb-2.5 max-sm:px-5 max-sm:py-6">
          <div
            role="img"
            aria-label={`A ${size} square metre plot drawn to scale beside a car`}
            className="relative w-full"
            style={{ aspectRatio: "30 / 15.5" }}
          >
            <div className="absolute bottom-0 left-0 box-border h-[96.8%] w-full rounded-[20px] border-[1.5px] border-dashed border-plot-line" />
            <div
              className="absolute bottom-0 left-0 flex items-start justify-end rounded-[20px] bg-gold"
              style={{
                width: `${(plot.w / 30) * 100}%`,
                height: `${(plot.h / 15.5) * 100}%`,
                transition:
                  "width .6s cubic-bezier(.2,.8,.2,1), height .6s cubic-bezier(.2,.8,.2,1)",
              }}
            >
              <span className="display px-[18px] py-3.5 text-[clamp(20px,2.6vw,38px)] leading-none text-navy">
                {size} sqm
              </span>
            </div>
            <svg
              aria-hidden="true"
              viewBox="0 0 90 36"
              className="absolute bottom-[8%] left-[4%] h-auto w-[15%]"
            >
              <rect x="0" y="0" width="90" height="36" rx="12" fill="#022276" />
              <path d="M24 5h9v26h-9q-5-13 0-26zM64 6h7q5 12 0 24h-7z" fill="#E5BB63" />
              <rect x="36" y="5" width="25" height="26" rx="5" fill="#FFFFFF" />
            </svg>
          </div>
          <p className="m-0 text-[15px] text-white">
            Example shape: {plot.w} by {plot.h} metres. Actual plot shapes vary, so check the survey
            plan.
          </p>
        </div>
      </div>
    </section>
  );
}
