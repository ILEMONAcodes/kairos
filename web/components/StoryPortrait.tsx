"use client";

import Image, { type StaticImageData } from "next/image";
import { useRef, useState } from "react";
import teamClose from "@/public/images/primecity-team-close.jpg";
import teamLoader from "@/public/images/primecity-team-loader.jpg";
import twoInCaps from "@/public/images/primecity.jpg";
import peaceSign from "@/public/images/hero-team-wave.jpg";
import story from "@/public/images/story.jpg";
import { clamp01, useScrollFrame } from "@/lib/scroll";

type Photo = {
  src: StaticImageData;
  alt: string;
  /** object-position, so the people and the KAIROS print sit inside the circle. */
  position?: string;
};

/** The About section's photos, in order. Each crop keeps a face or the KAIROS print in the circle. */
const STORY_PHOTOS: readonly Photo[] = [
  {
    src: peaceSign,
    alt: "A smiling Kairos team member in a branded vest giving a peace sign on site",
    position: "object-[29%_50%]",
  },
  {
    src: teamLoader,
    alt: "Kairos team members in branded vests watching a wheel loader clear land",
    position: "object-[80%_50%]",
  },
  {
    src: twoInCaps,
    alt: "Two members of the Kairos team in Kairos caps, smiling as they look out over an estate",
    position: "object-[31%_50%]",
  },
  {
    src: teamClose,
    alt: "Kairos team members in branded vests beside the wheel loader on site",
    position: "object-[0%_50%]",
  },
  { src: story, alt: "A Kairos team member in a branded hard hat and vest on site" },
];

/*
 * How wide each photo is drawn: the circle is 510px across from 641px up and
 * about 83vw on phones, and a photo wider than it is tall fills the circle's
 * height, so it is drawn wider than the circle by its aspect ratio.
 */
function sizesFor(src: StaticImageData): string {
  const k = Math.max(1, src.width / src.height);
  return `(max-width: 640px) ${Math.round(83 * k)}vw, ${Math.round(510 * k)}px`;
}

/**
 * Round photo with a gold ring.
 *
 * With several photos (the homepage's About section), the photo changes as the
 * circle moves through the window, forwards when scrolling down and back when
 * scrolling up, and the ring, in one gold arc per photo, turns with the scroll:
 * one arc per photo. With one photo, the ring draws around it as the section
 * enters, as in the design. With reduced motion the photos change without
 * fading and the ring stays still.
 */
export function StoryPortrait({ photos = STORY_PHOTOS }: { photos?: readonly Photo[] }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const settled = useRef<boolean | null>(null);
  const [index, setIndex] = useState(0);
  const count = photos.length;
  const several = count > 1;

  useScrollFrame(({ vh, still }) => {
    const box = boxRef.current;
    const ring = ringRef.current;
    if (!box || !ring || !svgRef.current) return;
    const { top, height } = box.getBoundingClientRect();

    if (several) {
      // 0 as the circle's top enters at the bottom of the window, 1 as its bottom leaves at the top.
      const p = clamp01((vh - top) / (vh + height));
      setIndex(Math.min(count - 1, Math.floor(p * count)));
      svgRef.current.style.transform = still ? "" : `rotate(${p * 360}deg)`;
      return;
    }

    // Already in view when the page loads: show the finished ring rather than jump back.
    if (settled.current === null) settled.current = top < vh;
    else if (top > vh) settled.current = false;
    const p = still || settled.current ? 1 : clamp01((vh * 0.9 - top) / (vh * 0.75));
    ring.setAttribute("stroke-dashoffset", String(100 - 100 * p));
  });

  return (
    <div ref={boxRef} className="rv-zoom relative aspect-square max-w-[560px] min-w-0 flex-[1_1_320px]">
      <div className="absolute inset-[4.5%] overflow-hidden rounded-full">
        {photos.map((photo, i) => (
          <Image
            key={photo.src.src}
            src={photo.src}
            alt={photo.alt}
            fill
            aria-hidden={i === index ? undefined : true}
            className={`object-cover ${photo.position ?? ""} ${
              several ? "transition-opacity duration-700 ease-kairos motion-reduce:transition-none" : ""
            } ${i === index ? "opacity-100" : "opacity-0"}`}
            sizes={sizesFor(photo.src)}
          />
        ))}
      </div>
      <svg
        ref={svgRef}
        aria-hidden="true"
        viewBox="0 0 200 200"
        className="absolute inset-0 size-full -rotate-90"
      >
        <circle cx="100" cy="100" r="97" fill="none" stroke="#E3E7F2" strokeWidth="3" />
        <circle
          ref={ringRef}
          cx="100"
          cy="100"
          r="97"
          fill="none"
          stroke="#BB8A2F"
          strokeWidth="3"
          strokeLinecap="round"
          pathLength={100}
          // Several photos: one arc per photo, with a gap between. One photo: a single arc that draws in.
          strokeDasharray={several ? `${100 / count - 4} 4` : "100"}
          strokeDashoffset={several ? 2 : 0}
        />
      </svg>
    </div>
  );
}
