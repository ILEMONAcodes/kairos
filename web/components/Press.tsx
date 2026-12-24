import Image from "next/image";
import { PRESS, type PressArticle } from "@/lib/press";
import { stagger } from "@/lib/reveal";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** "2024-12-29" → "December 2024", the same on every server whatever its time zone. */
function monthYear(date: string): string {
  const [year, month] = date.split("-");
  return `${MONTHS[Number(month) - 1]} ${year}`;
}

/** Area each logo covers in the banner from 641px wide, in px² (about 173 × 37). */
const LOGO_AREA = 6500;

/**
 * Sizes the logos so they look equal. Matching their heights would draw the long
 * one-line wordmarks big and the stacked Housing TV Africa mark tiny, so each
 * gets the same area instead: height = √(area ÷ width-to-height ratio). Then
 * `weight` evens out how heavy each looks. The results, in px:
 * Vanguard 173 × 37, BusinessDay 176 × 30, Leadership 190 × 38, Blueprint
 * 183 × 29 and Housing TV Africa 98 × 56. Phones draw them at 72%.
 */
function logoSize({ logo, weight }: PressArticle): { width: number; height: number } {
  const ratio = logo.width / logo.height;
  const height = Math.sqrt(LOGO_AREA / ratio) * weight;
  return { width: Math.round(height * ratio), height: Math.round(height) };
}

/** One run of the five logos. The copies only fill the loop and are hidden from screen readers. */
function LogoRun({ copy = false }: { copy?: boolean }) {
  return (
    <ul
      aria-label={copy ? undefined : "Featured in"}
      aria-hidden={copy || undefined}
      className={`m-0 flex flex-none list-none items-center gap-x-[72px] p-0 pr-[72px] max-sm:gap-x-12 max-sm:pr-12 ${
        copy
          ? "motion-reduce:hidden"
          : "motion-reduce:flex-1 motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-6 motion-reduce:px-5"
      }`}
    >
      {PRESS.map((a) => {
        const { width, height } = logoSize(a);
        return (
          <li key={a.outlet} className="flex flex-none">
            <Image
              src={a.logo}
              alt={copy ? "" : a.outlet}
              width={width}
              height={height}
              // Lazy loading never starts for a logo clipped at the banner's edge, so it
              // would appear blank as it slides in. They are small: load them with the
              // page, after everything else.
              loading="eager"
              fetchPriority="low"
              style={{ height: `calc(${height}px * var(--logo-scale))` }}
              className="w-auto max-w-none rounded-[4px]"
            />
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The papers' logos moving right to left, edge to edge. Moving content needs a
 * way to stop it (WCAG 2.2.2): a mouse over the banner pauses it, and tapping it
 * pauses or plays it, like the hero slideshow. The tap area is a real checkbox,
 * so it also works from the keyboard and without JavaScript. With reduced motion
 * the logos stand still in one centred row.
 */
function LogoBanner() {
  return (
    <div className="press-band rv relative overflow-hidden py-6 [--logo-scale:1] max-sm:py-4 max-sm:[--logo-scale:0.72]">
      <input id="press-logos-pause" type="checkbox" className="marquee-pause peer sr-only motion-reduce:hidden" />
      <label
        htmlFor="press-logos-pause"
        className="absolute inset-0 z-[1] cursor-pointer rounded-[28px] peer-focus-visible:outline-3 peer-focus-visible:-outline-offset-6 peer-focus-visible:outline-gold-mid peer-focus-visible:outline-solid motion-reduce:hidden"
      >
        <span className="sr-only">Pause the moving logos</span>
      </label>
      <div className="marquee-track flex w-max motion-reduce:w-full">
        <LogoRun />
        <LogoRun copy />
        <LogoRun copy />
        <LogoRun copy />
      </div>
    </div>
  );
}

function PressCard({
  article,
  index,
  featured = false,
}: {
  article: PressArticle;
  index: number;
  featured?: boolean;
}) {
  return (
    <a
      href={article.url}
      rel="noopener"
      style={stagger(index)}
      className={`press group flex min-w-0 flex-col gap-4 rounded-[28px] pt-6 pr-6 pb-7 pl-7 no-underline max-sm:pl-6 ${
        featured
          ? "rv-left bg-gold text-navy row-span-2 hover:text-navy max-lg:col-span-2 max-lg:row-span-1 max-sm:col-span-1"
          : "rv bg-navy text-white"
      }`}
    >
      <span className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px] font-semibold">
        <span className={`rounded-full px-3.5 py-1.5 ${featured ? "bg-navy text-gold" : "bg-gold text-navy"}`}>
          {article.outlet}
        </span>
        <span className={featured ? "" : "text-gold"}>
          {article.kicker && `${article.kicker} · `}
          <time dateTime={article.date}>{monthYear(article.date)}</time>
        </span>
      </span>
      <span
        className={`font-display block font-semibold tracking-[-0.015em] text-balance decoration-2 underline-offset-[5px] group-hover:underline ${
          featured
            ? "text-[clamp(28px,3vw,40px)] leading-[1.12] lg:mt-auto"
            : "text-[22px] leading-[1.25] max-sm:text-[20px]"
        }`}
      >
        {article.title}
      </span>
    </a>
  );
}

export function Press() {
  const [lead, ...rest] = PRESS;
  return (
    <section id="press" className="pt-12 pb-[72px] max-sm:pt-10 max-sm:pb-14">
      <div className="mx-auto max-w-page px-6 max-sm:px-5">
        <h2 className="rv-left display m-0 mb-4 text-[clamp(36px,4.4vw,50px)] leading-[1.05] text-navy">
          In the press
        </h2>
      </div>
      <LogoBanner />
      <div className="mx-auto mt-6 grid max-w-page grid-cols-3 gap-6 px-6 max-lg:grid-cols-2 max-sm:mt-6 max-sm:grid-cols-1 max-sm:gap-3 max-sm:px-5">
        <PressCard article={lead} index={0} featured />
        {rest.map((a, i) => (
          <PressCard key={a.outlet} article={a} index={(i % 2) + 1} />
        ))}
      </div>
    </section>
  );
}
