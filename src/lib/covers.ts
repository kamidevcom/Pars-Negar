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
