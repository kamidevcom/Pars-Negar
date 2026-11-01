import type { MetadataRoute } from "next";
import { siteConfig } from "@/data/site-config";
import {
  getArticles,
  getCategories,
  getIndustries,
  getPackages,
  getPortfolioProjects,
  getServices,
} from "@/lib/data";

const staticPaths = [
  "/",
  "/about",
  "/contact",
  "/services",
  "/packages",
  "/industries",
  "/portfolio",
  "/blog",
  "/process",
  "/faq",
  "/request",
  "/consultation",
  "/privacy",
  "/terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, services, packages, industries, projects, articles] =
    await Promise.all([
      getCategories(),
      getServices(),
      getPackages(),
      getIndustries(),
      getPortfolioProjects(),
      getArticles(),
    ]);

  const entries: { path: string; lastModified?: string }[] = [
    ...staticPaths.map((path) => ({ path })),
    ...categories.map((category) => ({ path: `/categories/${category.slug}` })),
    ...services.map((service) => ({ path: `/services/${service.slug}`, lastModified: service.updatedAt })),
    ...packages.map((pkg) => ({ path: `/packages/${pkg.slug}`, lastModified: pkg.updatedAt })),
    ...industries.map((industry) => ({ path: `/industries/${industry.slug}` })),
    ...projects.map((project) => ({ path: `/portfolio/${project.slug}` })),
    ...articles.map((article) => ({ path: `/blog/${article.slug}`, lastModified: article.publishedAt })),
  ];

  return entries.map(({ path, lastModified }) => ({
    url: new URL(path, siteConfig.siteUrl).toString(),
    ...(lastModified ? { lastModified } : {}),
  }));
}
