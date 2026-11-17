import type { Metadata } from "next";
import { siteConfig } from "@/data/site-config";

interface PageMetadataInput {
  title?: string;
  /** When set, used as-is for document/OG/Twitter titles (no site-name template). */
  absoluteTitle?: string;
  description?: string;
  path?: string;
  robots?: Metadata["robots"];
  image?: string;
  imageAlt?: string;
  openGraphType?: "website" | "article";
}

export function createPageMetadata({
  title,
  absoluteTitle,
  description = siteConfig.description,
  path = "/",
  robots,
  image = "/images/og/default.jpg",
  imageAlt = `${siteConfig.name}؛ طراحی، چاپ و فناوری کسب‌وکار`,
  openGraphType = "website",
}: PageMetadataInput = {}): Metadata {
  const url = siteConfig.siteUrl
    ? new URL(path, siteConfig.siteUrl).toString()
    : undefined;
  // Version query helps messengers refresh a previously cached cover.
  const imageUrl = image.includes("?") ? image : `${image}?v=20261117`;
  const imagePath = new URL(imageUrl, siteConfig.siteUrl).pathname.toLowerCase();
  const imageType = imagePath.endsWith(".webp")
    ? "image/webp"
    : imagePath.endsWith(".png")
      ? "image/png"
      : "image/jpeg";
  const isDefaultOg = imagePath.includes("/images/og/default.");
  const imageWidth = isDefaultOg ? 1024 : 1200;
  const imageHeight = isDefaultOg
    ? 576
    : imageType === "image/webp"
      ? 675
      : 630;
  const socialTitle = absoluteTitle
    ?? (title ? `${title} | ${siteConfig.name}` : siteConfig.name);

  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    robots,
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      title: socialTitle,
      description,
      siteName: siteConfig.name,
      locale: siteConfig.defaultOgLocale,
      type: openGraphType,
      url,
      images: [{
        url: imageUrl,
        width: imageWidth,
        height: imageHeight,
        type: imageType,
        alt: imageAlt,
      }],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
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
