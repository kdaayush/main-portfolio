import type { MetadataRoute } from "next";
import { portfolioData } from "@/data/portfolio";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: portfolioData.seo.siteUrl,
      lastModified: new Date("2026-12-24"),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
