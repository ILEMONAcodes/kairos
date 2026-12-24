"use client";

import { useId, useState } from "react";
import { stagger } from "@/lib/reveal";

const FAQS: [string, string][] = [
  [
    "Are the titles verified?",
    "Yes. Every plot comes with documents you can verify, and title checks are completed before allocation.",
  ],
  [
    "Can I pay in instalments?",
    "Yes, on most estates. An advisor will help you choose a payment plan that fits your goal.",
  ],
  [
    "Which estates still have plots?",
    "PrimeCity Ilorin in Oke-Ose and Àbíké Garden in Laduba-Afon. The Kairos Estate and Kairos Estate II are sold out.",
  ],
];

export function Faq() {
  const [open, setOpen] = useState(0);
  const base = useId();

  return (
    <div className="grid gap-3">
      {FAQS.map(([q, a], i) => {
        const isOpen = open === i;
        const answerId = `${base}-a${i}`;
        return (
          <div key={q} style={stagger(i)} className="rv-right rounded-[28px] bg-pale">
            <h3 className="m-0">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={answerId}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="font-display flex min-h-[76px] w-full items-center justify-between gap-5 rounded-[28px] border-0 bg-transparent py-3.5 pr-4 pl-[26px] text-left text-[22px] leading-[1.25] font-semibold text-navy"
              >
                {q}
                <span
                  className={`flex size-[46px] flex-none items-center justify-center rounded-full ${
                    isOpen ? "bg-navy text-white" : "bg-white text-gold-deep"
                  }`}
                >
                  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
                    <path
                      d={isOpen ? "M4 12h16" : "M4 12h16M12 4v16"}
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </svg>
                </span>
              </button>
            </h3>
            <p
              id={answerId}
              hidden={!isOpen}
              className="faqa m-0 pr-[72px] pb-[26px] pl-[26px] text-[18px] max-sm:pr-[26px]"
            >
              {a}
            </p>
          </div>
        );
      })}
    </div>
  );
}
