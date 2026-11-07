import { siteConfig } from "@/data/site-config";
import type {
  ArticleFaqItem,
  BusinessProfile,
  ContactConfiguration,
  FAQItem,
  Service,
} from "@/lib/types";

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
  faqs,
}: {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt?: string;
  author: string;
  imageUrl?: string;
  faqs?: ArticleFaqItem[];
}) {
  const pageUrl = absoluteSiteUrl(`/blog/${slug}`);
  const image = imageUrl
    ? new URL(imageUrl, siteConfig.siteUrl).toString()
    : absoluteSiteUrl("/images/covers/services-header-hq.webp");

  const article = {
    "@type": "Article",
    headline: title,
    description,
    image: [image],
    datePublished: publishedAt,
    dateModified: updatedAt ?? publishedAt,
    url: pageUrl,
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

  if (!faqs || faqs.length === 0) {
    return {
      "@context": "https://schema.org",
      ...article,
    };
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      article,
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };
}

export function getBusinessProfileStructuredData(business: BusinessProfile) {
  const pageUrl = absoluteSiteUrl(`/businesses/${business.slug}`);
  const city = business.city?.trim();
  const country = business.country?.trim();
  const website = business.digital.find(
    (item) =>
      item.href &&
      (item.label === "وب‌سایت" ||
        item.label.includes("وب‌سایت") ||
        item.label.includes("سایت")),
  )?.href;
  const telephone =
    business.digital.find((item) => item.label === "تلفن دفتر")?.value ??
    business.phone ??
    undefined;
  const sameAs = business.digital
    .map((item) => item.href)
    .filter((href): href is string => Boolean(href) && href.startsWith("http"));
  const foundingDate = business.foundedYear
    ? business.foundedYear
        .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
        .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: business.name,
    alternateName: business.nameEn,
    description: business.seoDescription ?? business.summary,
    url: website ?? pageUrl,
    foundingDate: foundingDate || undefined,
    telephone: telephone || undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: business.address ?? undefined,
      addressLocality: city || undefined,
      addressCountry: country === "ایران" ? "IR" : country || undefined,
    },
    knowsAbout: business.industry,
    image: business.coverImage
      ? absoluteSiteUrl(business.coverImage)
      : business.logoUrl
        ? absoluteSiteUrl(business.logoUrl)
        : undefined,
    sameAs: sameAs.length > 0 ? sameAs : undefined,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": pageUrl,
    },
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
