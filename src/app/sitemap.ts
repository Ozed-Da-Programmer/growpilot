import type { MetadataRoute } from "next";
import { appConfig } from "@/lib/config/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/login", "/register"];
  return routes.map((route) => ({
    url: `${appConfig.url}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.6,
  }));
}
