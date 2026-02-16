import { MetadataRoute } from "next";
import { getAllPlugins } from "@/lib/data";
import { CATEGORIES } from "@/lib/types";

const BASE_URL = "https://agentrating.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const plugins = getAllPlugins();

  const staticPages = [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 1.0 },
    { url: `${BASE_URL}/about`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.5 },
  ];

  const categoryPages = Object.keys(CATEGORIES).map((slug) => ({
    url: `${BASE_URL}/category/${slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const pluginPages = plugins.map((p) => ({
    url: `${BASE_URL}/plugin/${p.slug}`,
    lastModified: new Date(p.last_updated),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticPages, ...categoryPages, ...pluginPages];
}
