import type { MetadataRoute } from "next";
import { getCatalogs } from "@/data/catalogs";
import { siteConfig } from "@/data/site-config";
import {
  getArticles,
  getBusinesses,
  getCategories,
  getIndustries,
  getPackages,
  getPortfolioProjects,
  getServices,
} from "@/lib/data";

/** Fallback lastModified for pages without per-item timestamps. */
const SITE_CONTENT_UPDATED_AT = "2026-11-03";

const staticPaths = [
  "/",
  "/about",
  "/contact",
  "/services",
  "/packages",
  "/industries",
  "/portfolio",
  "/businesses",
  "/blog",
  "/process",
  "/faq",
  "/request",
  "/consultation",
  "/privacy",
  "/terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, services, packages, industries, projects, articles, bizProfiles] =
    await Promise.all([
      getCategories(),
      getServices(),
      getPackages(),
      getIndustries(),
      getPortfolioProjects(),
      getArticles(),
      getBusinesses(),
    ]);
  const catalogs = getCatalogs();

  const entries: { path: string; lastModified?: string }[] = [
    ...staticPaths.map((path) => ({ path, lastModified: SITE_CONTENT_UPDATED_AT })),
    ...categories.map((category) => ({
      path: `/categories/${category.slug}`,
      lastModified: SITE_CONTENT_UPDATED_AT,
    })),
    ...services.map((service) => ({
      path: `/services/${service.slug}`,
      lastModified: service.updatedAt ?? SITE_CONTENT_UPDATED_AT,
    })),
    ...packages.map((pkg) => ({
      path: `/packages/${pkg.slug}`,
      lastModified: pkg.updatedAt ?? SITE_CONTENT_UPDATED_AT,
    })),
    ...industries.map((industry) => ({
      path: `/industries/${industry.slug}`,
      lastModified: SITE_CONTENT_UPDATED_AT,
    })),
    ...projects.map((project) => ({
      path: `/portfolio/${project.slug}`,
      lastModified: SITE_CONTENT_UPDATED_AT,
    })),
    ...articles.map((article) => ({
      path: `/blog/${article.slug}`,
      lastModified: article.updatedAt ?? article.publishedAt,
    })),
    ...bizProfiles.map((business) => ({
      path: `/businesses/${business.slug}`,
      lastModified: business.updatedAt ?? business.reviewedAt ?? business.publishedAt,
    })),
    ...catalogs.map((catalog) => ({
      path: `/catalog/${catalog.slug}`,
      lastModified: catalog.updatedAt ?? SITE_CONTENT_UPDATED_AT,
    })),
  ];

  return entries.map(({ path, lastModified }) => ({
    url: new URL(path, siteConfig.siteUrl).toString(),
    ...(lastModified ? { lastModified } : {}),
  }));
}
