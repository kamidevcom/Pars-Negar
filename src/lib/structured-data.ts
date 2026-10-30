import { siteConfig } from "@/data/site-config";

export function absoluteSiteUrl(path: string) {
  return new URL(path, siteConfig.siteUrl).toString();
}

export function getSiteStructuredData() {
  const organizationId = absoluteSiteUrl("/#organization");
  const websiteId = absoluteSiteUrl("/#website");

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": organizationId,
        name: siteConfig.name,
        alternateName: siteConfig.nameEn,
        url: siteConfig.siteUrl,
        logo: absoluteSiteUrl("/brand/pars-negar-mark.svg"),
        image: absoluteSiteUrl("/images/covers/services-header-hq.webp"),
        description: siteConfig.description,
        telephone: ["+989385631522", "+989158345457"],
        address: {
          "@type": "PostalAddress",
          streetAddress: "بلوار معلم، معلم ۱۹",
          addressLocality: "مشهد",
          addressRegion: "خراسان رضوی",
          addressCountry: "IR",
        },
        areaServed: {
          "@type": "Country",
          name: "ایران",
        },
        sameAs: ["https://www.instagram.com/pars.negar.co/"],
        contactPoint: {
          "@type": "ContactPoint",
          telephone: "+989385631522",
          contactType: "customer service",
          availableLanguage: ["Persian"],
          hoursAvailable: {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "https://schema.org/Monday",
              "https://schema.org/Tuesday",
              "https://schema.org/Wednesday",
              "https://schema.org/Thursday",
              "https://schema.org/Friday",
              "https://schema.org/Saturday",
              "https://schema.org/Sunday",
            ],
            opens: "09:00",
            closes: "22:00",
          },
        },
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: siteConfig.siteUrl,
        name: siteConfig.name,
        alternateName: siteConfig.nameEn,
        inLanguage: "fa-IR",
        publisher: { "@id": organizationId },
      },
    ],
  };
}

export function getArticleStructuredData({
  slug,
  title,
  description,
  publishedAt,
  author,
  imageUrl,
}: {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  author: string;
  imageUrl?: string;
}) {
  const pageUrl = absoluteSiteUrl(`/blog/${slug}`);
  const image = imageUrl
    ? new URL(imageUrl, siteConfig.siteUrl).toString()
    : absoluteSiteUrl("/images/covers/services-header-hq.webp");

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    image: [image],
    datePublished: publishedAt,
    author: {
      "@type": "Organization",
      name: author,
      url: siteConfig.siteUrl,
    },
    publisher: {
      "@type": "Organization",
      "@id": absoluteSiteUrl("/#organization"),
      name: siteConfig.name,
      logo: {
        "@type": "ImageObject",
        url: absoluteSiteUrl("/brand/pars-negar-mark.svg"),
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": pageUrl,
    },
    inLanguage: "fa-IR",
  };
}
