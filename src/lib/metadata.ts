import type { Metadata } from "next";
import { siteConfig } from "@/data/site-config";

interface PageMetadataInput {
  title?: string;
  description?: string;
  path?: string;
  robots?: Metadata["robots"];
  image?: string;
  openGraphType?: "website" | "article";
}

export function createPageMetadata({
  title,
  description = siteConfig.description,
  path = "/",
  robots,
  image = "/images/covers/services-header-hq.webp",
  openGraphType = "website",
}: PageMetadataInput = {}): Metadata {
  const url = siteConfig.siteUrl
    ? new URL(path, siteConfig.siteUrl).toString()
    : undefined;

  return {
    title,
    description,
    robots,
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      title: title ? `${title} | ${siteConfig.name}` : siteConfig.name,
      description,
      siteName: siteConfig.name,
      locale: siteConfig.defaultOgLocale,
      type: openGraphType,
      url,
      images: [{ url: image, alt: `${siteConfig.name}؛ طراحی، چاپ و فناوری کسب‌وکار` }],
    },
    twitter: {
      card: "summary_large_image",
      title: title ? `${title} | ${siteConfig.name}` : siteConfig.name,
      description,
      images: [image],
    },
  };
}

export function getMetadataBase(): URL | undefined {
  if (!siteConfig.siteUrl) return undefined;
  try {
    return new URL(siteConfig.siteUrl);
  } catch {
    return undefined;
  }
}
