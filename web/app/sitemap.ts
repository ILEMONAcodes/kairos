import type { MetadataRoute } from "next";
import { ESTATE_PAGES, estateHref } from "@/lib/estate-pages";
import { siteConfig } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${siteConfig.url}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...ESTATE_PAGES.map((p) => ({
      url: `${siteConfig.url}${estateHref(p.slug)}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
