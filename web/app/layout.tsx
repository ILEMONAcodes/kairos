import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk, Hanken_Grotesk } from "next/font/google";
import { IconSprite } from "@/components/Icon";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { REVEAL_BOOT } from "@/lib/reveal";
import { siteConfig } from "@/lib/site-config";
import "./globals.css";

const familjen = Familjen_Grotesk({
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700"],
  variable: "--font-familjen",
  display: "swap",
});

const hanken = Hanken_Grotesk({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "600", "700"],
  variable: "--font-hanken",
  display: "swap",
});

const title = "Kairos Realty | Plots for sale in Ilorin";
const description =
  "Plots from 150 to 450 sqm in Ilorin, with title checks completed before allocation and flexible payment plans on most estates.";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title,
  description,
  applicationName: siteConfig.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: siteConfig.name,
    title,
    description,
    locale: "en_NG",
  },
  twitter: { card: "summary_large_image", title, description },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#022276",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the inline script below adds data-reveal before React loads.
    <html lang="en-NG" className={`${familjen.variable} ${hanken.variable}`} suppressHydrationWarning>
      <head>
        {/* Before the first paint, so the reveals start hidden without a flash. */}
        <script dangerouslySetInnerHTML={{ __html: REVEAL_BOOT }} />
      </head>
      <body>
        {/* Once for every page: Next keeps recently visited pages in the document,
            hidden, and a copy inside a hidden page would hide its gradients. */}
        <IconSprite />
        {children}
        <RevealOnScroll />
      </body>
    </html>
  );
}
