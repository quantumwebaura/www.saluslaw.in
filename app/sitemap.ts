import type { MetadataRoute } from "next";
import { siteUrl } from "./site";
import { practiceAreas } from "./data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl) return [];

  const paths = [
    "",
    "/practice-areas",
    "/sectors-and-industries",
    "/articles",
    "/about",
    "/contact",
    ...practiceAreas.map((p) => `/practice-areas/${p.slug}`),
  ];

  return Array.from(new Set(paths), (path) => ({
    url: `${siteUrl}${path}`,
  }));
}