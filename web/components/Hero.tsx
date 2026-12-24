import { HeroSlideshow } from "./HeroSlideshow";
import { ArrowDot } from "./Icon";
import { SectionCurve } from "./SectionCurve";

export function Hero() {
  return (
    <section className="hero relative overflow-hidden bg-navy text-white">
      <div className="hbox relative">
        <div className="coin absolute overflow-hidden rounded-full">
          <HeroSlideshow />
        </div>
        <div className="key absolute left-0 box-border flex items-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 920 290"
            className="absolute top-0 right-0 h-full w-auto"
            style={{ aspectRatio: "920 / 290" }}
          >
            <path
              d="M0 0L780.0 0.0Q826 0 850.2 39.1L902.1 123.1Q920 152 910.1 184.5L886.7 261.3Q878 290 848.0 290.0L804.0 290.0Q790 290 790.0 276.0L790.0 264.0Q790 250 776.0 250.0L758.0 250.0Q744 250 744.0 264.0L744.0 276.0Q744 290 730.0 290.0L708.0 290.0Q694 290 694.0 276.0L694.0 264.0Q694 250 680.0 250.0L662.0 250.0Q648 250 648.0 264.0L648.0 276.0Q648 290 634.0 290.0L0 290Z"
              fill="#022276"
            />
          </svg>
          <h1 className="head display relative m-0 leading-none tracking-[-0.035em] whitespace-nowrap">
            The right moment
            <br />
            to own the earth
          </h1>
        </div>
        <div className="below relative z-[4] box-border">
          <p className="mb-7 text-[20px] leading-[1.55]">
            At Kairos, we believe in a new standard of trust in land ownership.
          </p>
          <div className="flex flex-wrap gap-3 max-sm:grid max-sm:gap-2.5">
            <a href="#inspection" className="btn bg-gold text-navy">
              Book an inspection
              <ArrowDot className="bg-navy text-white" />
            </a>
            <a
              href="#estates"
              className="btn justify-center border-[1.5px] border-solid border-white px-7 text-white"
            >
              See the estates
            </a>
          </div>
        </div>
      </div>
      <SectionCurve overlay above="transparent" ribbon="gold" fill="#FFFFFF" />
    </section>
  );
}
