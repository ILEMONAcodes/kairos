import Image from "next/image";
import Link from "next/link";
import { estateHref, estatePage } from "@/lib/estate-pages";
import { formatPrice, formatSize, sellingHeading, type Estate } from "@/lib/estate-types";
import { SEED_ESTATES } from "@/lib/seed-estates";
import { EstateCardPhotos } from "./EstateCardPhotos";
import { stagger } from "@/lib/reveal";
import { Icon } from "./Icon";

/*
 * How wide a card's photo is drawn. A photo covers the whole card, so a 3:2
 * photo is as wide as 1.5 times the card's height: 480px tall on phones, up to
 * 600px from 901px. From 641px to 900px the card is the full width.
 */
const PHOTO_SIZES = "(max-width: 640px) 190vw, (max-width: 900px) 100vw, 900px";

/** Only local images are allowed; anything else falls back to the seed photo. */
function photoFor(estate: Estate): { src: string; alt: string } | null {
  if (estate.image?.startsWith("/images/")) {
    return { src: estate.image, alt: estate.image_alt ?? "" };
  }
  const seed = SEED_ESTATES.find((s) => s.slug === estate.slug);
  return seed?.image ? { src: seed.image, alt: seed.image_alt ?? "" } : null;
}

/** An estate with a page of its own opens it, with its photos swiping; the others go to the booking form. */
function EstateCard({ estate, index }: { estate: Estate; index: number }) {
  const page = estatePage(estate.slug);
  const photo = photoFor(estate);
  const size = formatSize(estate);
  const className =
    "estate rv @container relative box-border flex min-h-[clamp(460px,42vw,600px)] min-w-0 flex-[1_1_340px] touch-pan-y items-end overflow-hidden rounded-photo bg-pale p-3.5 text-navy no-underline max-sm:min-h-[480px] max-sm:rounded-[30px] max-sm:p-2.5";
  const body = (
    <>
      {page ? (
        <EstateCardPhotos photos={page.cardPhotos} sizes={PHOTO_SIZES} />
      ) : (
        photo && (
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes={PHOTO_SIZES}
            className="object-cover object-[50%_0]"
          />
        )
      )}
      <span className="absolute top-5 left-5 rounded-full bg-white px-[18px] py-[9px] text-[15px] leading-[1.3] font-semibold">
        Selling now
      </span>
      <span className="relative box-border block w-full overflow-hidden rounded-card bg-white px-[26px] py-6">
        <span className="fill absolute inset-0 bg-gold" />
        <strong className="display relative mb-3 block text-[32px] leading-[1.1]">{estate.name}</strong>
        <span className="relative flex items-end justify-between gap-4">
          <span className="grid min-w-0 gap-[7px]">
            {estate.location && (
              <span className="flex items-center gap-2.5">
                <Icon name="pin" size={22} />
                {estate.location}
              </span>
            )}
            {size && (
              <span className="flex items-center gap-2.5">
                <Icon name="plot" size={22} />
                {size}
              </span>
            )}
            <span className="flex items-center gap-2.5">
              <Icon name="tag" size={22} />
              {formatPrice(estate)}
            </span>
          </span>
          <span className="flex size-[58px] flex-none items-center justify-center rounded-full bg-navy text-white">
            <Icon name="go" size={26} />
          </span>
        </span>
      </span>
    </>
  );
  return page ? (
    <Link href={estateHref(estate.slug)} prefetch className={className} style={stagger(index)}>
      {body}
    </Link>
  ) : (
    <a href="#inspection" className={className} style={stagger(index)}>
      {body}
    </a>
  );
}

function SoldOutPill({ estate, index }: { estate: Estate; index: number }) {
  return (
    <div
      style={stagger(index)}
      className="rv flex flex-[1_1_280px] items-center gap-4 rounded-full bg-pale py-[18px] pr-6 pl-[18px] text-navy">
      <span className="flex size-[52px] flex-none items-center justify-center rounded-full bg-gold-pale text-gold-deep">
        <Icon name="key" size={24} />
      </span>
      <span className="leading-[1.35]">
        <strong className="text-[19px]">{estate.name}</strong>
        <br />
        Sold out
      </span>
    </div>
  );
}

export function Estates({ estates }: { estates: Estate[] }) {
  const selling = estates.filter((e) => e.status === "selling");
  const soldOut = estates.filter((e) => e.status === "sold_out");
  return (
    <section
      id="estates"
      className="mx-auto max-w-page px-6 pt-20 pb-[104px] max-sm:px-5 max-sm:py-14"
    >
      <div className="mb-11 flex flex-wrap items-end justify-between gap-x-16 gap-y-5">
        <h2 className="rv-left display m-0 flex-[1_1_480px] text-[clamp(36px,4.4vw,62px)] leading-[1.05] text-navy">
          {sellingHeading(selling.length)}
        </h2>
        <p className="rv-right m-0 flex-[0_1_420px]">
          Walk the land before you decide. Our team will take you to either site and answer your
          questions there.
        </p>
      </div>
      <div className="flex flex-wrap gap-6">
        {selling.map((e, i) => (
          <EstateCard key={e.slug} estate={e} index={i} />
        ))}
      </div>
      {soldOut.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-4">
          {soldOut.map((e, i) => (
            <SoldOutPill key={e.slug} estate={e} index={i} />
          ))}
        </div>
      )}
    </section>
  );
}
