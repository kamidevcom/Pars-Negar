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
