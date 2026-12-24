import type { StaticImageData } from "next/image";
import type { IconName } from "@/components/Icon";
import billboard from "@/public/images/primecity-billboard.jpg";
import cleared from "@/public/images/primecity-cleared.jpg";
import loader from "@/public/images/primecity-loader.jpg";
import poster from "@/public/images/primecity-poster.jpg";
import teamClose from "@/public/images/primecity-team-close.jpg";
import teamLoader from "@/public/images/primecity-team-loader.jpg";
import lookout from "@/public/images/primecity.jpg";

export type EstatePhoto = {
  src: StaticImageData;
  alt: string;
  /** object-position for the estate card, where the default crop would hide the point of the photo. */
  cardPosition?: string;
  /** Classes for the photo's frame on the card, to fit it to part of the card. */
  cardFrame?: string;
};

/** A photo in the estate page's mosaic. */
export type MosaicPhoto = {
  src: StaticImageData;
  alt: string;
  /** Two columns wide instead of one (the full width from 900px down). */
  wide?: boolean;
  /** object-position, where the centre crop would cut off the KAIROS print or the point of the photo. */
  position?: string;
};

/**
 * An estate with a page of its own at /estates/<slug>. The facts (location,
 * plot sizes, price) come from the estates table; this holds the words and
 * photos. Every line here is Kairos's own: from the PrimeCity billboard and
 * the titles of the photos Kairos supplied.
 */
export type EstatePage = {
  slug: string;
  /** The line under the name on the billboard. */
  tagline: string;
  /** The billboard's first line, and the three under it. */
  headline: string;
  points: readonly { text: string; icon: IconName }[];
  /** Heading over the progress photos. */
  progressTitle: string;
  /** The estate card swipes through these, starting with the first. The first also leads the page and is its link preview. */
  cardPhotos: readonly [EstatePhoto, ...EstatePhoto[]];
  /** The round photo beside the headline. */
  portrait: { src: StaticImageData; alt: string; position: string };
  /** The mosaic under the progress heading, in reading order: four columns on wide screens, two from 900px down. */
  progressPhotos: readonly MosaicPhoto[];
};

const posterPhoto: EstatePhoto = {
  src: poster,
  alt: "Introducing PrimeCity by Kairos, where the smart city begins: a launch poster of a covered stage between red curtains",
  // The poster's top band (the Kairos logo and social handle) sits above the card, so the
  // card's "Selling now" badge never covers the logo, and its orange bottom line sits wholly
  // behind the white panel. "Introducing PrimeCity By Kairos" stays whole at every width.
  cardFrame: "-top-[20cqw] bottom-[40px] @max-[30rem]:bottom-[140px]",
};
const billboardPhoto: EstatePhoto = {
  src: billboard,
  alt: "Kairos team members beside the PrimeCity billboard: PrimeCity by Kairos, where the smart city begins",
  // Keep the billboard's right side, so "PrimeCity" and "By Kairos" show whole.
  cardPosition: "object-[100%_0]",
  // A card narrower than 480px (phones, and two side by side at 641-900px) is too narrow for both:
  // there the billboard fills only the part above the white panel.
  cardFrame: "@max-[30rem]:bottom-[175px]",
};
const loaderAlt = "A wheel loader clearing land at PrimeCity Ilorin";
const clearedAlt = "Cleared red earth with fresh tyre tracks at PrimeCity Ilorin";

export const ESTATE_PAGES: readonly EstatePage[] = [
  {
    slug: "primecity-ilorin",
    tagline: "…where the smart city begins",
    headline: "Buy where Ilorin is growing.",
    points: [
      { text: "A peaceful place to live.", icon: "home" },
      { text: "A powerful place to invest.", icon: "goal" },
      { text: "Right where Ilorin is headed next.", icon: "map" },
    ],
    progressTitle: "Progress you can see, development you can trust",
    cardPhotos: [
      posterPhoto,
      billboardPhoto,
      { src: loader, alt: loaderAlt },
      { src: cleared, alt: clearedAlt },
    ],
    portrait: {
      src: lookout,
      alt: "Two members of the Kairos team in Kairos caps, smiling as they look out over the estate",
      // Centres the two men, so both caps and the shirt print sit inside the circle.
      position: "object-[31%_50%]",
    },
    progressPhotos: [
      { src: billboard, alt: billboardPhoto.alt, wide: true },
      {
        src: teamLoader,
        alt: "Kairos team members in branded vests watching a wheel loader clear land at PrimeCity Ilorin",
        wide: true,
        // Low enough to keep the KAIROS print on the vests, high enough to keep the loader's cab.
        position: "object-[50%_62%]",
      },
      { src: loader, alt: loaderAlt },
      { src: cleared, alt: clearedAlt },
      {
        src: teamClose,
        alt: "Kairos team members in branded vests beside the wheel loader on site",
        wide: true,
        position: "object-[50%_55%]",
      },
    ],
  },
];

export function estatePage(slug: string): EstatePage | undefined {
  return ESTATE_PAGES.find((p) => p.slug === slug);
}

export function estateHref(slug: string): string {
  return `/estates/${slug}`;
}
