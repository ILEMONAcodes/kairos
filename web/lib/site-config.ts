/**
 * Facts the page shows that Kairos still has to supply. Every value is read
 * from the environment so nothing is invented and no square-bracket
 * placeholder can reach the live page.
 *
 * These are read on the server while the page is rendered, so a change
 * needs a rebuild or a revalidation of the page. Server code only: it uses the
 * same phone parser as the booking API.
 */
import { toE164 } from "./server/phone";

function clean(value: string | undefined): string | null {
  const v = value?.trim();
  return v ? v : null;
}

/**
 * A number Kairos supplies, checked with Nigeria as the default region, so
 * "0803 000 0000" and "+234 803 000 0000" both work. An invalid number is
 * left out (with a warning) rather than shown broken.
 */
function phoneNumber(name: string): { shown: string; e164: string } | null {
  const shown = clean(process.env[name]);
  if (!shown) return null;
  const e164 = toE164(shown);
  if (!e164) {
    console.warn(`[kairos] ${name} is not a valid phone number; it is hidden`);
    return null;
  }
  return { shown, e164 };
}

const phone = phoneNumber("KAIROS_PHONE");
const whatsapp = phoneNumber("KAIROS_WHATSAPP") ?? phone;

export const siteConfig = {
  name: "Kairos Realty Development Limited",
  shortName: "Kairos Realty",
  url: (clean(process.env.SITE_URL) ?? "http://localhost:3000").replace(/\/$/, ""),
  email: clean(process.env.KAIROS_EMAIL) ?? "Kairosrealtydevelopment@gmail.com",
  /** Shown as written, for example "0803 000 0000". Null hides the phone row. */
  phone: phone?.shown ?? null,
  /** International form for tel: links and structured data, for example "+2348030000000". */
  phoneE164: phone?.e164 ?? null,
  /** wa.me wants the country code and digits only. Null hides every WhatsApp button. */
  whatsappUrl: whatsapp ? `https://wa.me/${whatsapp.e164.slice(1)}` : null,
  officeAddress: clean(process.env.KAIROS_OFFICE_ADDRESS) ?? "Ilorin, Kwara State",
  instagram: "https://www.instagram.com/kairosng__/",
  facebook: "https://www.facebook.com/profile.php?id=61560015765132",
  /** Footer links stay hidden until each page exists. */
  companyLinks: [
    { label: "Partnership", url: clean(process.env.PARTNERSHIP_URL) },
    { label: "Careers", url: clean(process.env.CAREERS_URL) },
    { label: "Blog", url: clean(process.env.BLOG_URL) },
  ],
} as const;
