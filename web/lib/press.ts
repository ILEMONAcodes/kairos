import type { StaticImageData } from "next/image";
import blueprint from "@/public/images/press/blueprint.png";
import businessday from "@/public/images/press/businessday.png";
import housingTv from "@/public/images/press/housing-tv-africa.png";
import leadership from "@/public/images/press/leadership.png";
import vanguard from "@/public/images/press/vanguard.svg";

export type PressArticle = {
  outlet: string;
  logo: StaticImageData;
  /**
   * How heavy the logo looks, for the banner's size calculation (see logoSize in
   * components/Press.tsx): below 1 for solid blocks of colour, which look bigger
   * than they are, above 1 for thin lettering.
   */
  weight: number;
  title: string;
  /** Publication date as the article shows it, yyyy-mm-dd. */
  date: string;
  url: string;
  /** Shown with the date above the headline. */
  kicker?: string;
};

/**
 * Supplied by Kairos and checked against each article: every one names Kairos
 * Realty Development Limited and its CEO, Maxwell David Taye. The first card
 * is shown large.
 */
export const PRESS: readonly [PressArticle, ...PressArticle[]] = [
  {
    outlet: "Vanguard",
    logo: vanguard,
    weight: 1,
    kicker: "Featured profile",
    title: "We Are Passionate About Dream Homes – Maxwell David Taye",
    date: "2024-12-29",
    url: "https://www.vanguardngr.com/2024/12/our-turning-points-secrets-of-success-special-focus-on-50-chief-executive-officers-of-distinction-in-nigeria-series/",
  },
  {
    outlet: "BusinessDay",
    logo: businessday,
    weight: 0.9,
    title: "Why Kwara Real Estate Market Is Good Destination for Investment",
    date: "2024-11-05",
    url: "https://businessday.ng/real-estate/article/why-kwara-real-estate-market-is-good-destination-for-investment/",
  },
  {
    outlet: "Leadership",
    logo: leadership,
    weight: 1.06,
    title: "Estate Firm Launches Operations, Promises Affordable Housing For Nigerians",
    date: "2024-06-01",
    url: "https://leadership.ng/estate-firm-launches-operations-promises-affordable-housing-for-nigerians/",
  },
  {
    outlet: "Blueprint",
    logo: blueprint,
    weight: 0.9,
    title: "Real Estate Industry Can Resolve Housing Deficit",
    date: "2024-06-04",
    url: "https://blueprint.ng/real-estate-industry-can-resolve-housing-deficit/",
  },
  {
    outlet: "Housing TV Africa",
    logo: housingTv,
    weight: 0.92,
    title: "Why Kwara’s Real Estate Market Is a Prime Investment Destination",
    date: "2024-11-06",
    url: "https://www.housingtvafrica.com/why-kwaras-real-estate-market-is-a-prime-investment-destination/",
  },
];
