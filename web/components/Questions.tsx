import { Faq } from "./Faq";

export function Questions() {
  return (
    <section
      id="questions"
      className="mx-auto flex max-w-page flex-wrap gap-x-[72px] gap-y-8 px-6 pt-[72px] pb-12 max-sm:px-5 max-sm:pt-14 max-sm:pb-10"
    >
      <h2 className="rv-left display m-0 min-w-0 flex-[0.8_1_300px] text-[clamp(36px,4.4vw,50px)] leading-[1.05] text-navy">
        Questions buyers ask first
      </h2>
      <div className="min-w-0 flex-[1.2_1_340px]">
        <Faq />
      </div>
    </section>
  );
}
