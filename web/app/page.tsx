import { About } from "@/components/About";
import { Booking } from "@/components/Booking";
import { Estates } from "@/components/Estates";
import { Hero } from "@/components/Hero";
import { HowToBuy } from "@/components/HowToBuy";
import { PhoneActionBar } from "@/components/PhoneActionBar";
import { PlotSizes } from "@/components/PlotSizes";
import { Press } from "@/components/Press";
import { Questions } from "@/components/Questions";
import { SectionCurve } from "@/components/SectionCurve";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getEstates } from "@/lib/estates";
import { siteConfig } from "@/lib/site-config";
import { realEstateAgentJsonLd } from "@/lib/structured-data";

const NAVY = "#022276";
const GOLD = "#E5BB63";
const WHITE = "#FFFFFF";

export default async function Home() {
  const { estates } = await getEstates();

  return (
    <div className="overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: realEstateAgentJsonLd() }}
      />
      <a
        href="#estates"
        className="sr-only z-30 rounded-full bg-white px-5 py-3 font-semibold text-navy focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="top">
        <Hero />
        <Estates estates={estates} />
        <PlotSizes />
        <About estates={estates} />
        <SectionCurve mirror above={WHITE} ribbon="gold" fill={NAVY} />
        <HowToBuy />
        <SectionCurve above={NAVY} ribbon="gold" fill={WHITE} />
        <Questions />
        <Press />
        <SectionCurve mirror above={WHITE} ribbon={NAVY} fill={GOLD} />
        <Booking estates={estates} />
      </main>
      <SectionCurve above={GOLD} ribbon={WHITE} fill={NAVY} />
      <SiteFooter estates={estates} />
      <PhoneActionBar whatsappUrl={siteConfig.whatsappUrl} />
    </div>
  );
}
