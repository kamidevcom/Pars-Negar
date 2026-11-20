const serviceCoverGroups: Record<string, string[]> = {
  "brand-design": ["logo-design", "visual-identity", "brand-redesign"],
  "business-card": ["business-card-design", "business-card-print"],
  print: [
    "letterhead-invoice-design", "brochure-catalog-design", "flyer-poster-design",
    "banner-design", "flyer-brochure-print", "poster-banner-print", "label-print",
    "packaging-promotional-print", "custom-print",
  ],
  website: [
    "corporate-website", "service-business-website", "landing-page",
    "ecommerce-website", "website-maintenance",
  ],
  "business-systems": [
    "custom-admin-panel", "custom-web-app", "process-analysis", "order-management",
    "customer-management", "inventory-payment-workflows", "management-dashboards",
    "reporting-analytics", "workflow-automation", "system-integration", "custom-business-software",
    "online-appointment-system",
  ],
};

const serviceCovers = new Map(
  Object.entries(serviceCoverGroups).flatMap(([group, slugs]) =>
    slugs.map((slug) => [slug, `/images/covers/photos/${group}.webp`] as const),
  ),
);

export function serviceCoverSrc(slug: string): string {
  return serviceCovers.get(slug) ?? `/images/covers/services/${encodeURIComponent(slug)}.svg`;
}

export function packageCoverSrc(slug: string): string {
  return `/images/covers/packages/${encodeURIComponent(slug)}.svg`;
}

export function categoryCoverSrc(slug: string): string {
  const covers: Record<string, string> = {
    "design-brand": "/images/covers/photos/brand-design.webp",
    print: "/images/covers/photos/print.webp",
    "web-digital": "/images/covers/photos/website.webp",
    "business-systems": "/images/covers/photos/business-systems.webp",
  };

  return covers[slug] ?? "/images/covers/services-header-hq.webp";
}

export function articleCoverSrc(category: string): string {
  const normalized = category.toLocaleLowerCase("fa");
  if (normalized.includes("چاپ")) return "/images/covers/photos/print.webp";
  if (normalized.includes("وب") || normalized.includes("دیجیتال")) {
    return "/images/covers/photos/website.webp";
  }
  if (normalized.includes("سیستم") || normalized.includes("کسب‌وکار")) {
    return "/images/covers/photos/business-systems.webp";
  }
  return "/images/covers/photos/brand-design.webp";
}

const articleCovers: Record<string, string> = {
  "why-consistent-brand-identity-matters": "/images/blog/why-consistent-brand-identity-matters.webp",
  "business-card-print-guide": "/images/blog/business-card-print-guide.webp",
  "business-card-guide": "/images/blog/business-card-guide-cover-v2.jpg",
  "questions-before-ordering-website": "/images/blog/questions-before-ordering-website.webp",
  "hidden-cost-of-manual-processes": "/images/blog/hidden-cost-of-manual-processes.webp",
  "customer-followup-basics": "/images/blog/customer-followup-basics.webp",
  "where-to-start-with-limited-budget": "/images/blog/where-to-start-with-limited-budget.webp",
  "logo-design-cost-guide": "/images/blog/logo-design-cost-guide.webp",
  "mashhad-service-website-guide": "/images/blog/mashhad-service-website-guide.webp",
  "beauty-salon-digital-catalog": "/images/blog/beauty-salon-digital-catalog.webp",
  "small-business-visual-identity-basics": "/images/blog/small-business-visual-identity-basics.webp",
  "tehran-print-packaging-expo-1405":
    "/images/blog/tehran-print-packaging-expo-1405.jpg",
  "online-appointment-system-guide":
    "/images/blog/online-appointment-system-guide-v2.jpg",
  "ai-website-design-guide":
    "/images/blog/ai-website-design-guide-cover-v2.jpg",
};

export function articleImageSrc(article: {
  slug: string;
  category: string;
  imageUrl?: string;
}): string {
  const imageUrl = article.imageUrl;
  if (imageUrl?.startsWith("/") && !imageUrl.startsWith("//")) return imageUrl;
  return articleCovers[article.slug] ?? articleCoverSrc(article.category);
}

export function articleSocialImageSrc(article: {
  slug: string;
  category: string;
  imageUrl?: string;
}): string {
  const image = articleImageSrc(article);
  const defaultImage = articleCovers[article.slug];
  return defaultImage && image === defaultImage
    ? image.replace(/\.webp$/, "-og.jpg")
    : image;
}
