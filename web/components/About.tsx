import type { Estate } from "@/lib/estate-types";
import { stagger } from "@/lib/reveal";
import { Stats } from "./Stats";
import { StoryPortrait } from "./StoryPortrait";

export function About({ estates }: { estates: Estate[] }) {
  const soldOut = estates.filter((e) => e.status === "sold_out").length;
  return (
    <section
      id="about"
      className="mx-auto flex max-w-page flex-wrap items-center gap-x-[88px] gap-y-12 px-6 pt-28 pb-[72px] max-sm:px-5 max-sm:py-14"
    >
      <StoryPortrait />
      <div className="min-w-0 flex-[1_1_340px]">
        <h2 className="rv-right display m-0 mb-[22px] text-[clamp(36px,4.4vw,62px)] leading-[1.05] text-navy">
          Kairos means the moment to act
        </h2>
        <p style={stagger(1)} className="rv-right m-0 mb-4 max-w-[560px] text-[19px]">
          In ancient Greek, kairos is the decisive moment, when an opportunity opens and the wise
          step through. We built a real estate company around it.
        </p>
        <p style={stagger(2)} className="rv-right m-0 mb-8 max-w-[560px] text-[19px]">
          We started in Ilorin to make land ownership secure, transparent and within reach of
          everyday people.
        </p>
        <Stats
          stats={[
            { value: estates.length, label: "estates launched", icon: "home" },
            { value: soldOut, label: "fully sold out", icon: "key" },
            { value: 2, suffix: "+", label: "years in business", icon: "cal" },
          ]}
        />
      </div>
    </section>
  );
}
