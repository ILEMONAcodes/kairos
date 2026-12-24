import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Booking } from "@/components/Booking";
import { HowToBuy } from "@/components/HowToBuy";
import { ArrowDot, Icon, type IconName } from "@/components/Icon";
import { PhoneActionBar } from "@/components/PhoneActionBar";
import { PlotSizes } from "@/components/PlotSizes";
import { SectionCurve } from "@/components/SectionCurve";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { StoryPortrait } from "@/components/StoryPortrait";
import { ESTATE_PAGES, estateHref, estatePage } from "@/lib/estate-pages";
import { formatPrice, formatSize } from "@/lib/estate-types";
import { getEstates } from "@/lib/estates";
import { stagger } from "@/lib/reveal";
import { siteConfig } from "@/lib/site-config";

const NAVY = "#022276";
const GOLD = "#E5BB63";
const WHITE = "#FFFFFF";

/** Mosaic photos: a wide one spans two of four columns, or the full width at 900px and below. */
const WIDE_SIZES = "(max-width: 900px) calc(100vw - 40px), 640px";
// A one-column tile is taller than a 3:2 photo is wide, so the photo is drawn wider than the tile.
const NARROW_SIZES = "(max-width: 900px) 70vw, 580px";

/** Only estates with a page in lib/estate-pages.ts have one; any other slug is a 404. */
export function generateStaticParams() {
  return ESTATE_PAGES.map((p) => ({ slug: p.slug }));
}

async function load(slug: string) {
  const page = estatePage(slug);
  if (!page) notFound();
  const { estates } = await getEstates();
  const estate = estates.find((e) => e.slug === slug);
  if (!estate) notFound();
  return { page, estate, estates };
}

export async function generateMetadata({ params }: PageProps<"/estates/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { page, estate } = await load(slug);
  const size = formatSize(estate);
  const title = `${estate.name} | Kairos Realty`;
  const description = [
    `${estate.name} by Kairos, ${page.tagline.replace(/^…/, "")}.`,
    size && estate.location ? `Plots of ${size} in ${estate.location}.` : null,
  ]
    .filter(Boolean)
    .join(" ");
  const [lead] = page.cardPhotos;
  return {
    title,
    description,
    alternates: { canonical: estateHref(slug) },
    openGraph: {
      type: "website",
      url: estateHref(slug),
      siteName: siteConfig.name,
      title,
      description,
      locale: "en_NG",
      images: [{ url: lead.src.src, width: lead.src.width, height: lead.src.height, alt: lead.alt }],
    },
    twitter: { card: "summary_large_image", title, description, images: [lead.src.src] },
  };
}

/**
 * The header, footer and phone bar are the same on every estate page, so they
 * stay outside the Suspense boundary. The estate itself depends on the URL, so
 * it is read inside the boundary (see the Next docs on instant navigation). The
 * page is prerendered for each slug in ESTATE_PAGES, and the homepage card
 * links with prefetch, so the fallback is rarely seen.
 */
export default function EstateView({ params }: PageProps<"/estates/[slug]">) {
  return (
    <div className="overflow-x-clip">
      <a
        href="#overview"
        className="sr-only z-30 rounded-full bg-white px-5 py-3 font-semibold text-navy focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <SiteHeader home="/" />
      <Suspense fallback={<main id="top" className="min-h-svh" />}>
        <EstateBody params={params} />
      </Suspense>
      <Footer />
      <PhoneActionBar whatsappUrl={siteConfig.whatsappUrl} after="story" />
    </div>
  );
}

async function Footer() {
  const { estates } = await getEstates();
  return <SiteFooter estates={estates} home="/" />;
}

async function EstateBody({ params }: { params: PageProps<"/estates/[slug]">["params"] }) {
  const { slug } = await params;
  const { page, estate, estates } = await load(slug);
  const size = formatSize(estate);
  const selling = estate.status === "selling";
  const [lead] = page.cardPhotos;
  // The lead photo is shown whole, in a frame of its own shape. A square one is narrower.
  const square = lead.src.height >= lead.src.width * 0.9;
  // This estate first, so the booking form starts on it.
  const bookable = [estate, ...estates.filter((e) => e.slug !== estate.slug)];

  // Each mosaic tile's place in its row of four columns (wide tiles take two), so the
  // tiles of a row zoom in one after another.
  const rowPlace: number[] = [];
  let column = 0;
  let place = 0;
  for (const photo of page.progressPhotos) {
    const span = photo.wide ? 2 : 1;
    if (column + span > 4) {
      column = 0;
      place = 0;
    }
    rowPlace.push(place++);
    column += span;
  }

  const facts: { icon: IconName; text: string }[] = [];
  if (estate.location) facts.push({ icon: "pin", text: estate.location });
  if (size) facts.push({ icon: "plot", text: size });
  facts.push({ icon: "tag", text: formatPrice(estate) });

  return (
    <>
      <main id="top">
        {/* Navy, with the gold curve under it, like the homepage's hero. */}
        <section id="overview" className="relative overflow-hidden bg-navy text-white">
          <div className="mx-auto flex max-w-page flex-wrap items-center gap-x-16 gap-y-10 px-6 pt-[148px] pb-[clamp(120px,13.5vw,220px)] max-sm:gap-y-9 max-sm:px-5 max-sm:pt-[108px]">
            <div className="min-w-0 flex-[1_1_400px]">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <Link
                  href="/#estates"
                  className="-my-3 inline-block py-3 font-semibold text-white underline hover:text-gold"
                >
                  All estates
                </Link>
                {/* The same badge as on the homepage's estate cards. */}
                <span className="rounded-full bg-white px-[18px] py-[9px] text-[15px] leading-[1.3] font-semibold text-navy">
                  {selling ? "Selling now" : "Sold out"}
                </span>
              </div>
              <h1 className="display mt-5 mb-3 text-[clamp(50px,6.6vw,96px)] leading-[0.98] tracking-[-0.035em] text-white">
                {estate.name}
              </h1>
              <p className="display m-0 mb-8 text-[clamp(24px,2.5vw,36px)] leading-[1.15] text-gold">
                {page.tagline}
              </p>
              <ul className="m-0 mb-10 flex list-none flex-wrap gap-2.5 p-0 max-sm:mb-8">
                {facts.map((f) => (
                  <li
                    key={f.icon}
                    className="flex min-h-[46px] items-center gap-2.5 rounded-full border-[1.5px] border-solid border-navy-line py-1 pr-[18px] pl-1 text-[16px] font-semibold max-sm:gap-2 max-sm:pr-3.5 max-sm:text-[15px]"
                  >
                    <span className="flex size-9 flex-none items-center justify-center rounded-full bg-gold text-navy max-sm:size-8">
                      <Icon name={f.icon} size={18} />
                    </span>
                    {f.text}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-3 max-sm:grid max-sm:gap-2.5">
                {selling && (
                  <a href="#inspection" className="btn bg-gold text-navy">
                    Book an inspection
                    <ArrowDot className="bg-navy text-white" />
                  </a>
                )}
                <a
                  href="#progress"
                  className="btn justify-center border-[1.5px] border-solid border-white px-7 text-white"
                >
                  See the progress
                </a>
              </div>
            </div>
            <div
              className={`relative min-w-0 overflow-hidden rounded-photo max-sm:rounded-[30px] ${
                square ? "max-w-[560px] flex-[1_1_360px]" : "flex-[1.2_1_440px]"
              }`}
              style={{ aspectRatio: `${lead.src.width} / ${lead.src.height}` }}
            >
              <Image
                src={lead.src}
                alt={lead.alt}
                fill
                sizes={
                  square
                    ? "(max-width: 900px) calc(100vw - 40px), 560px"
                    : "(max-width: 900px) calc(100vw - 40px), 700px"
                }
                preload
                fetchPriority="high"
                className="object-cover"
              />
            </div>
          </div>
          <SectionCurve overlay above="transparent" ribbon="gold" fill={WHITE} />
        </section>

        <section
          id="story"
          className="mx-auto flex max-w-page flex-wrap items-center gap-x-[88px] gap-y-12 px-6 pt-16 pb-[72px] max-sm:px-5 max-sm:pt-6 max-sm:pb-14"
        >
          <StoryPortrait photos={[page.portrait]} />
          <div className="min-w-0 flex-[1_1_340px]">
            <h2 className="rv-right display m-0 mb-8 text-[clamp(36px,4.4vw,62px)] leading-[1.05] text-navy max-sm:mb-6">
              {page.headline}
            </h2>
            <ul className="m-0 mb-10 grid list-none gap-3.5 p-0 max-sm:mb-8 max-sm:gap-2.5">
              {page.points.map((p, i) => (
                <li
                  key={p.text}
                  style={stagger(i + 1)}
                  className="rv-right flex items-center gap-4 rounded-card bg-pale py-3.5 pr-5 pl-3.5 text-[20px] leading-[1.3] font-semibold text-navy max-sm:rounded-[22px] max-sm:text-[18px]"
                >
                  <span className="flex size-[50px] flex-none items-center justify-center rounded-full bg-gold-pale text-gold-deep">
                    <Icon name={p.icon} size={22} />
                  </span>
                  {p.text}
                </li>
              ))}
            </ul>
            {selling && (
              <a href="#inspection" className="btn rv bg-navy text-white">
                Book an inspection
                <ArrowDot className="bg-gold text-navy" />
              </a>
            )}
          </div>
        </section>

        <section
          id="progress"
          className="mx-auto max-w-page px-6 pt-12 pb-[104px] max-sm:px-5 max-sm:pt-8 max-sm:pb-14"
        >
          <h2 className="rv-left display m-0 mb-10 max-w-[900px] text-[clamp(36px,4.4vw,62px)] leading-[1.05] text-navy max-sm:mb-7">
            {page.progressTitle}
          </h2>
          <div className="grid auto-rows-[clamp(260px,26vw,380px)] grid-cols-4 gap-6 max-md:auto-rows-auto max-md:grid-cols-2 max-sm:gap-3">
            {page.progressPhotos.map((photo, i) => (
              <div
                key={photo.alt}
                style={stagger(rowPlace[i])}
                className={`rv-zoom relative overflow-hidden rounded-photo max-sm:rounded-[24px] ${
                  photo.wide ? "col-span-2 max-md:aspect-[3/2]" : "max-md:aspect-square"
                }`}
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes={photo.wide ? WIDE_SIZES : NARROW_SIZES}
                  className={`object-cover ${photo.position ?? ""}`}
                />
              </div>
            ))}
          </div>
        </section>

        <div className="pb-28 max-sm:pb-14">
          <PlotSizes />
        </div>
        <SectionCurve mirror above={WHITE} ribbon="gold" fill={NAVY} />
        <HowToBuy />
        <SectionCurve above={NAVY} ribbon={WHITE} fill={GOLD} />
        <Booking estates={bookable} />
      </main>
      <SectionCurve above={GOLD} ribbon={WHITE} fill={NAVY} />
    </>
  );
}
