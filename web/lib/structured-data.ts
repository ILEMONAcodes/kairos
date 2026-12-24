import { siteConfig } from "./site-config";

/**
 * RealEstateAgent structured data, using confirmed facts only. The phone
 * number and street address are added only once Kairos supplies them.
 */
export function realEstateAgentJsonLd(): string {
  const { url, name, email, phoneE164, officeAddress, instagram, facebook } = siteConfig;
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name,
    url,
    logo: `${url}/images/logo.png`,
    image: `${url}/images/hero.jpg`,
    email,
    areaServed: { "@type": "City", name: "Ilorin" },
    address: {
      "@type": "PostalAddress",
      ...(process.env.KAIROS_OFFICE_ADDRESS?.trim() ? { streetAddress: officeAddress } : {}),
      addressLocality: "Ilorin",
      addressRegion: "Kwara State",
      addressCountry: "NG",
    },
    sameAs: [instagram, facebook],
  };
  if (phoneE164) data.telephone = phoneE164;
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
