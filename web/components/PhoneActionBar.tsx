"use client";

import { useState } from "react";
import { useMenuOpen } from "@/lib/menu-store";
import { useScrollFrame } from "@/lib/scroll";
import { Icon } from "./Icon";

/** The element with this id on the page being shown, not on a page Next keeps hidden. */
function shown(id: string): Element | undefined {
  return [...document.querySelectorAll(`[id="${id}"]`)].find((e) => e.getClientRects().length > 0);
}

/**
 * Floating bar on screens 900px and narrower. It appears once the section
 * with the id `after` comes into view (the estates, on the homepage) and
 * leaves when the booking form arrives.
 */
export function PhoneActionBar({
  whatsappUrl,
  after = "estates",
}: {
  whatsappUrl: string | null;
  after?: string;
}) {
  const [show, setShow] = useState(false);
  const menuOpen = useMenuOpen();

  useScrollFrame(({ vw, vh }) => {
    if (vw > 900) {
      setShow(false);
      return;
    }
    const start = shown(after);
    const booking = shown("inspection");
    if (!start || !booking) return;
    setShow(
      start.getBoundingClientRect().top < vh * 0.6 &&
        booking.getBoundingClientRect().top > vh * 0.75,
    );
  });

  if (!show || menuOpen) return null;

  return (
    <div className="phonebar fixed right-3 bottom-[calc(12px+env(safe-area-inset-bottom))] left-3 z-[15] gap-2 rounded-full bg-white p-[7px] text-[15px] whitespace-nowrap shadow-actionbar">
      <a
        href="#inspection"
        className="flex min-h-[50px] flex-[1.5] items-center justify-center rounded-full bg-gold font-bold text-navy no-underline hover:text-navy"
      >
        Book an inspection
      </a>
      {whatsappUrl && (
        <a
          href={whatsappUrl}
          className="flex min-h-[50px] flex-1 items-center justify-center gap-[7px] rounded-full bg-navy font-semibold text-white no-underline hover:text-white"
        >
          <Icon name="chat" size={20} />
          WhatsApp
        </a>
      )}
    </div>
  );
}
