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
  image = "/images/og/default.jpg",
  openGraphType = "website",
}: PageMetadataInput = {}): Metadata {
  const url = siteConfig.siteUrl
    ? new URL(path, siteConfig.siteUrl).toString()
    : undefined;
  // Version query helps messengers refresh a previously cached cover.
  const imageUrl = image.includes("?") ? image : `${image}?v=20261101b`;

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
      images: [{
        url: imageUrl,
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: `${siteConfig.name}؛ طراحی، چاپ و فناوری کسب‌وکار`,
      }],
    },
    twitter: {
      card: "summary_large_image",
      title: title ? `${title} | ${siteConfig.name}` : siteConfig.name,
      description,
      images: [imageUrl],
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
