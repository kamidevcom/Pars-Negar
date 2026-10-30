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

  const dynamicPaths = [
    ...categories.map((category) => `/categories/${category.slug}`),
    ...services.map((service) => `/services/${service.slug}`),
    ...packages.map((pkg) => `/packages/${pkg.slug}`),
    ...industries.map((industry) => `/industries/${industry.slug}`),
    ...projects.map((project) => `/portfolio/${project.slug}`),
    ...articles.map((article) => `/blog/${article.slug}`),
  ];

  return [...staticPaths, ...dynamicPaths].map((path) => ({
    url: new URL(path, siteConfig.siteUrl).toString(),
  }));
}
