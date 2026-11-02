import { siteConfig } from "@/data/site-config";
import type { ContactConfiguration, FAQItem, Service } from "@/lib/types";

export function absoluteSiteUrl(path: string) {
  return new URL(path, siteConfig.siteUrl).toString();
}

export function getSiteStructuredData(contact: ContactConfiguration) {
  const organizationId = absoluteSiteUrl("/#organization");
  const websiteId = absoluteSiteUrl("/#website");
  const telephones = contact.channels
    .filter((channel) => channel.href?.startsWith("tel:"))
    .map((channel) => channel.href!.slice(4));
  const socialLinks = contact.socials.filter((social) => social.configured).map((social) => social.href);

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
        telephone: telephones,
        address: {
          "@type": "PostalAddress",
          streetAddress: "بلوار معلم، معلم ۱۹",
          addressLocality: "مشهد",
          addressRegion: "خراسان رضوی",
          addressCountry: "IR",
        },
        areaServed: [
          {
            "@type": "City",
            name: "مشهد",
          },
          {
            "@type": "AdministrativeArea",
            name: "خراسان رضوی",
          },
        ],
        sameAs: socialLinks,
        contactPoint: {
          "@type": "ContactPoint",
          telephone: telephones[0],
          contactType: "customer service",
          availableLanguage: ["Persian", "fa"],
          areaServed: "IR",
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
  updatedAt,
  author,
  imageUrl,
}: {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt?: string;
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
    dateModified: updatedAt ?? publishedAt,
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

export function getFaqPageStructuredData(faqs: FAQItem[]) {
  if (!faqs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function getServiceStructuredData(service: Service) {
  const pageUrl = absoluteSiteUrl(`/services/${service.slug}`);
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.seoDescription ?? service.summary,
    url: pageUrl,
    provider: {
      "@type": "ProfessionalService",
      "@id": absoluteSiteUrl("/#organization"),
      name: siteConfig.name,
    },
    areaServed: [
      { "@type": "City", name: "مشهد" },
      { "@type": "AdministrativeArea", name: "خراسان رضوی" },
    ],
    serviceType: service.title,
  };

  if (
    service.priceAmount &&
    (service.priceType === "fixed" || service.priceType === "from")
  ) {
    data.offers = {
      "@type": "Offer",
      priceCurrency: "IRR",
      price: service.priceAmount,
      url: pageUrl,
      availability: "https://schema.org/InStock",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: service.priceAmount,
        priceCurrency: "IRR",
        ...(service.priceType === "from"
          ? { name: "قیمت شروع" }
          : { name: "قیمت پایه" }),
      },
    };
  }

  return data;
}
