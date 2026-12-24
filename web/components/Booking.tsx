import type { Estate } from "@/lib/estate-types";
import { stagger } from "@/lib/reveal";
import { siteConfig } from "@/lib/site-config";
import { BookingForm } from "./BookingForm";
import { Icon, type IconName } from "./Icon";

function ContactRow({
  icon,
  title,
  children,
}: {
  icon: IconName;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-4">
      <span className="flex size-[54px] flex-none items-center justify-center rounded-full bg-navy text-gold">
        <Icon name={icon} size={25} />
      </span>
      <div className="min-w-0 leading-[1.45]">
        <strong>{title}</strong>
        <br />
        {children}
      </div>
    </div>
  );
}

export function Booking({ estates }: { estates: Estate[] }) {
  const options = estates
    .filter((e) => e.status === "selling")
    .map((e) => ({ slug: e.slug, name: e.name }));
  const { phone, phoneE164, email, officeAddress } = siteConfig;

  return (
    <section id="inspection" className="on-gold bg-gold text-navy">
      <div className="mx-auto flex max-w-page flex-wrap items-center gap-x-20 gap-y-12 px-6 pt-16 pb-[72px] max-sm:gap-7 max-sm:px-5 max-sm:py-14">
        <div className="visit">
          <div className="vh rv-left">
            <h2 className="display m-0 mb-[18px] text-[clamp(42px,5.4vw,76px)] leading-none tracking-[-0.035em]">
              Come and stand on it
            </h2>
            <p className="m-0 max-w-[440px] text-[19px]">
              Choose an estate and a day. We will call to confirm your visit.
            </p>
          </div>
          <div id="contact" style={stagger(1)} className="vinfo rv-left grid gap-[18px]">
            {phone && phoneE164 && (
              <ContactRow icon="chat" title="Call or WhatsApp">
                <a
                  href={`tel:${phoneE164}`}
                  className="-my-3 inline-block py-3 text-navy underline hover:text-navy"
                >
                  {phone}
                </a>
              </ContactRow>
            )}
            <ContactRow icon="mail" title="Email">
              <a
                href={`mailto:${email}`}
                className="-my-3 inline-block max-w-full py-3 text-navy underline [overflow-wrap:anywhere] hover:text-navy max-lg:text-[15px]"
              >
                {email}
              </a>
            </ContactRow>
            <ContactRow icon="office" title="Office">
              {officeAddress}
            </ContactRow>
          </div>
        </div>
        <div className="vform rv-right box-border min-w-0 flex-[1.15_1_300px] rounded-[40px] bg-white p-10 max-sm:rounded-[30px] max-sm:px-5 max-sm:py-6">
          <BookingForm estates={options} />
        </div>
      </div>
    </section>
  );
}
