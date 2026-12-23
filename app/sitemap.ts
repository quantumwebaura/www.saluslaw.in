import type { MetadataRoute } from "next";
import { siteUrl } from "./site";
import { practiceAreas } from "./data";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
 if(!siteUrl) return [];
 return ["", "/practice-areas", "/sectors-and-industries", "/articles", "/about", "/contact",...practiceAreas.map(p=>`/practice-areas/${p.slug}`)].map(path=>({url:`${siteUrl}${path}`}));
}
