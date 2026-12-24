import Image from "next/image";
import { cacheLife } from "next/cache";
import logoWhite from "@/public/images/logo-white.png";
import { estateHref, estatePage } from "@/lib/estate-pages";
import type { Estate } from "@/lib/estate-types";
import { siteConfig } from "@/lib/site-config";
import { Icon } from "./Icon";

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

// 44px tall touch targets; the spacing stays as in the design.
const link = "py-[8.5px] text-white no-underline hover:text-gold";
const social =
  "box-border flex size-[50px] items-center justify-center rounded-full border-[1.5px] border-solid border-navy-line text-white hover:text-gold";

/** `home` is "/" on pages other than the homepage, as for SiteHeader. */
export function SiteFooter({ estates, home = "" }: { estates: Estate[]; home?: "" | "/" }) {
  const selling = estates.filter((e) => e.status === "selling");
  const company = siteConfig.companyLinks.filter((l) => l.url);
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto flex max-w-page flex-wrap justify-between gap-x-[72px] gap-y-12 px-6 py-10 max-sm:px-5">
        <Image
          src={logoWhite}
          alt="Kairos Realty Development Limited"
          className="h-auto w-[min(100%,320px)] self-start max-sm:w-[200px]"
          sizes="(max-width: 640px) 200px, 320px"
        />
        <div className="flex flex-wrap gap-x-[72px] gap-y-10 max-sm:grid max-sm:w-full max-sm:grid-cols-2 max-sm:gap-x-6 max-sm:gap-y-8">
          <nav aria-label="Estates" className="grid content-start">
            <strong className="mb-1.5">Estates</strong>
            {selling.map((e) => (
              <a key={e.slug} href={estatePage(e.slug) ? estateHref(e.slug) : `${home}#estates`} className={link}>
                {e.name}
              </a>
            ))}
          </nav>
          <nav aria-label="Company" className="grid content-start max-sm:row-span-2">
            <strong className="mb-1.5">Company</strong>
            <a href={`${home}#about`} className={link}>
              About
            </a>
            {company.map((l) => (
              <a key={l.label} href={l.url ?? undefined} className={link}>
                {l.label}
              </a>
            ))}
          </nav>
          <div>
            <strong>Follow</strong>
            <div className="mt-3 flex gap-2.5">
              <a href={siteConfig.instagram} aria-label="Kairos on Instagram" className={social}>
                <Icon name="ig" size={22} />
              </a>
              <a href={siteConfig.facebook} aria-label="Kairos on Facebook" className={social}>
                <Icon name="fb" size={22} />
              </a>
            </div>
          </div>
        </div>
        <p className="m-0 flex-[1_0_100%] text-[15px]">
          © <CopyrightYear /> Kairos Realty Development Limited
        </p>
      </div>
    </footer>
  );
}
