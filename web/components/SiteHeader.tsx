"use client";

import Image from "next/image";
import { useEffect, useId, useRef } from "react";
import logo from "@/public/images/logo.png";
import { setMenuOpen, useMenuOpen } from "@/lib/menu-store";
import { ArrowDot, Icon, type IconName } from "./Icon";

const LINKS: { href: string; label: string; icon: IconName }[] = [
  { href: "#estates", label: "Estates", icon: "home" },
  { href: "#sizes", label: "Plot sizes", icon: "plot" },
  { href: "#about", label: "About", icon: "pin" },
  { href: "#buying", label: "How to buy", icon: "key" },
  { href: "#questions", label: "Questions", icon: "chat" },
];

/**
 * The menu bar. `home` is "/" on pages other than the homepage, so the section
 * links go back to the homepage's sections.
 */
export function SiteHeader({ home = "" }: { home?: "" | "/" }) {
  const open = useMenuOpen();
  const buttonRef = useRef<HTMLButtonElement>(null);
  // Unique per page: Next keeps recently visited pages in the document, hidden.
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth > 900) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const close = () => setMenuOpen(false);

  return (
    <header className="bar0">
      <div className="mx-auto box-border max-w-panel rounded-[34px] bg-white shadow-bar">
        <div className="flex items-center justify-between gap-5 py-2 pr-2 pl-6 max-lg:gap-3">
          <a href={home || "#top"} className="flex min-h-11 items-center" onClick={close}>
            <Image
              src={logo}
              alt="Kairos Realty Development Limited"
              className="block h-auto w-[156px] max-lg:w-[136px] max-md:w-[156px] max-sm:w-[136px]"
              sizes="156px"
              loading="eager"
            />
          </a>
          <nav aria-label="Main" className="navlinks flex gap-1 font-semibold whitespace-nowrap max-lg:gap-0.5 max-lg:text-[16px] max-md:hidden">
            {LINKS.map((l) => (
              <a key={l.href} href={home + l.href} className="px-[18px] py-[11px] text-navy no-underline max-lg:px-2">
                {l.label}
              </a>
            ))}
          </nav>
          <a
            href="#inspection"
            className="btn min-h-[52px] bg-navy text-[16px] whitespace-nowrap text-white hover:text-white max-lg:gap-3 max-lg:pl-5 max-lg:text-[15px] max-md:hidden"
          >
            Book an inspection
            <ArrowDot size={38} icon={19} className="bg-gold text-navy" />
          </a>
          <button
            ref={buttonRef}
            type="button"
            className="menubtn hidden min-h-[46px] items-center rounded-full border-0 bg-navy px-[22px] font-semibold text-white max-md:flex"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setMenuOpen(!open)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
        {open && (
          <nav
            id={menuId}
            aria-label="Mobile"
            className="font-display grid gap-1.5 px-3 pt-2 pb-3.5 text-[24px] leading-[1.3] font-semibold md:hidden"
          >
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={home + l.href}
                onClick={close}
                className="flex items-center gap-4 rounded-full bg-pale px-2.5 py-2 text-navy no-underline"
              >
                <span className="flex size-11 flex-none items-center justify-center rounded-full bg-gold-pale text-gold-deep">
                  <Icon name={l.icon} size={20} />
                </span>
                {l.label}
              </a>
            ))}
            <a
              href="#inspection"
              onClick={close}
              className="btn mt-1.5 bg-gold font-sans text-navy hover:text-navy"
            >
              Book an inspection
              <ArrowDot className="bg-navy text-white" />
            </a>
          </nav>
        )}
      </div>
    </header>
  );
}
