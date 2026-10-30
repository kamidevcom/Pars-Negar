import type { MetadataRoute } from "next";
import { siteConfig } from "@/data/site-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: "/api",
      },
      {
        userAgent: "OAI-SearchBot",
        allow: "/",
        disallow: "/api",
      },
    ],
    sitemap: new URL("/sitemap.xml", siteConfig.siteUrl).toString(),
  };
}
