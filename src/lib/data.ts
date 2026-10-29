import { articles } from "@/data/articles";
import { categories } from "@/data/categories";
import { faqs } from "@/data/faqs";
import { industries } from "@/data/industries";
import { portfolioProjects } from "@/data/portfolio";
import { processSteps } from "@/data/site-config";
import { readPackagesFromDatabase, readServicesFromDatabase } from "@/lib/server/catalog";
import type {
  Article,
  FAQItem,
  Industry,
  Package,
  PortfolioProject,
  ProcessStep,
  SearchResult,
  Service,
  ServiceCategory,
  ServiceCategorySlug,
} from "@/lib/types";

export async function getServices(): Promise<Service[]> {
  return readServicesFromDatabase();
}

export async function getFeaturedServices(): Promise<Service[]> {
  return (await getServices()).filter((service) => service.featured);
}

export async function getServiceBySlug(
  slug: string,
): Promise<Service | undefined> {
  return (await getServices()).find((service) => service.slug === slug);
}

export async function getServicesByCategory(
  categorySlug: ServiceCategorySlug,
): Promise<Service[]> {
  return (await getServices()).filter((service) => service.categorySlug === categorySlug);
}

export async function getServicesBySlugs(slugs: string[]): Promise<Service[]> {
  const services = await getServices();
  return slugs.map((slug) => services.find((service) => service.slug === slug))
    .filter((service): service is Service => Boolean(service));
}

export async function getCategories(): Promise<ServiceCategory[]> {
  return categories;
}

export async function getCategoryBySlug(
  slug: string,
): Promise<ServiceCategory | undefined> {
  return categories.find((category) => category.slug === slug);
}

export async function getPackages(): Promise<Package[]> {
  return readPackagesFromDatabase();
}

export async function getFeaturedPackages(): Promise<Package[]> {
  return (await getPackages()).filter((item) => item.featured);
}

export async function getPackageBySlug(
  slug: string,
): Promise<Package | undefined> {
  return (await getPackages()).find((item) => item.slug === slug);
}

export async function getPackagesBySlugs(slugs: string[]): Promise<Package[]> {
  const packages = await getPackages();
  return slugs.map((slug) => packages.find((item) => item.slug === slug))
    .filter((item): item is Package => Boolean(item));
}

export async function getIndustries(): Promise<Industry[]> {
  return industries;
}

export async function getIndustryBySlug(
  slug: string,
): Promise<Industry | undefined> {
  return industries.find((industry) => industry.slug === slug);
}

export async function getPortfolioProjects(): Promise<PortfolioProject[]> {
  return portfolioProjects;
}

export async function getPortfolioProjectBySlug(
  slug: string,
): Promise<PortfolioProject | undefined> {
  return portfolioProjects.find((project) => project.slug === slug);
}

export async function getFeaturedPortfolioProjects(): Promise<
  PortfolioProject[]
> {
  return portfolioProjects.slice(0, 3);
}

export async function getArticles(): Promise<Article[]> {
  return [...articles].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
}

export async function getFeaturedArticle(): Promise<Article | undefined> {
  return articles.find((article) => article.featured) ?? articles[0];
}

export async function getArticleBySlug(slug: string): Promise<Article | undefined> {
  return articles.find((article) => article.slug === slug);
}

export async function getRelatedArticles(
  article: Article,
  limit = 3,
): Promise<Article[]> {
  const others = articles.filter((item) => item.slug !== article.slug);
  const sameCategory = others.filter((item) => item.category === article.category);
  const rest = others.filter((item) => item.category !== article.category);
  return [...sameCategory, ...rest].slice(0, limit);
}

export async function getArticleCategoryNames(): Promise<string[]> {
  return Array.from(new Set(articles.map((article) => article.category)));
}

export async function getFaqs(): Promise<FAQItem[]> {
  return faqs;
}

export async function getFaqsForService(
  service: Service,
  limit = 5,
): Promise<FAQItem[]> {
  const specific = faqs.filter((faq) => faq.serviceSlug === service.slug);
  const general = faqs.filter((faq) => faq.category === "general");
  const pricing = faqs.filter((faq) => faq.category === "services-pricing");
  return [...specific, ...general.slice(0, 2), ...pricing.slice(0, 1)].slice(0, limit);
}

export async function getFaqsForPackage(
  pkg: Package,
  limit = 5,
): Promise<FAQItem[]> {
  const specific = faqs.filter((faq) => faq.packageSlug === pkg.slug);
  const process = faqs.filter((faq) => faq.category === "process-timeline");
  const pricing = faqs.filter((faq) => faq.category === "services-pricing");
  return [...specific, ...process.slice(0, 2), ...pricing.slice(0, 1)].slice(0, limit);
}

export async function getProcessSteps(): Promise<ProcessStep[]> {
  return processSteps;
}

export async function getRelatedServices(
  service: Service,
  limit = 3,
): Promise<Service[]> {
  const related = await getServicesBySlugs(service.relatedServiceSlugs);
  if (related.length >= limit) {
    return related.slice(0, limit);
  }
  const fallback = (await getServices()).filter(
    (item) =>
      item.categorySlug === service.categorySlug &&
      item.slug !== service.slug &&
      !related.some((rel) => rel.slug === item.slug),
  );
  return [...related, ...fallback].slice(0, limit);
}

export async function getPackagesForService(service: Service): Promise<Package[]> {
  return (await getPackages())
    .filter((pkg) =>
      pkg.includes.some((item) => item.serviceSlug === service.slug),
    )
    .slice(0, 3);
}

function normalizeQuery(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u200c/g, " ")
    .replace(/\s+/g, " ");
}

function matchesQuery(fields: string[], query: string): boolean {
  const normalized = normalizeQuery(query);
  if (!normalized) return true;
  const terms = normalized.split(" ");
  const haystack = normalizeQuery(fields.join(" "));
  return terms.every((term) => haystack.includes(term));
}

export function serviceMatchesQuery(service: Service, query: string): boolean {
  return matchesQuery(
    [service.title, service.summary, ...service.deliverables, ...service.problems],
    query,
  );
}

export function portfolioMatchesQuery(
  project: PortfolioProject,
  query: string,
): boolean {
  return matchesQuery(
    [project.title, project.summary, project.projectType, ...project.servicesDelivered],
    query,
  );
}

export function articleMatchesQuery(article: Article, query: string): boolean {
  return matchesQuery(
    [article.title, article.excerpt, article.category],
    query,
  );
}

export async function searchContent(query: string): Promise<SearchResult[]> {
  const normalized = normalizeQuery(query);
  if (!normalized) return [];

  const results: SearchResult[] = [];

  for (const service of await getServices()) {
    if (matchesQuery([service.title, service.summary, ...service.deliverables], normalized)) {
      results.push({
        id: service.id,
        type: "service",
        title: service.title,
        description: service.summary,
        href: `/services/${service.slug}`,
        context: categories.find((c) => c.slug === service.categorySlug)?.title,
      });
    }
  }

  for (const pkg of await getPackages()) {
    if (matchesQuery([pkg.title, pkg.tagline, pkg.summary, ...pkg.idealFor], normalized)) {
      results.push({
        id: pkg.id,
        type: "package",
        title: pkg.title,
        description: pkg.summary,
        href: `/packages/${pkg.slug}`,
        context: "بسته خدمت",
      });
    }
  }

  for (const industry of industries) {
    if (matchesQuery([industry.title, industry.summary], normalized)) {
      results.push({
        id: industry.id,
        type: "industry",
        title: industry.title,
        description: industry.summary,
        href: `/industries/${industry.slug}`,
        context: "حوزه فعالیت",
      });
    }
  }

  for (const project of portfolioProjects) {
    if (matchesQuery([project.title, project.summary, project.projectType], normalized)) {
      results.push({
        id: project.id,
        type: "portfolio",
        title: project.title,
        description: project.summary,
        href: `/portfolio/${project.slug}`,
        context: "نمونه‌کار",
      });
    }
  }

  for (const article of articles) {
    if (matchesQuery([article.title, article.excerpt, article.category], normalized)) {
      results.push({
        id: article.id,
        type: "article",
        title: article.title,
        description: article.excerpt,
        href: `/blog/${article.slug}`,
        context: article.category,
      });
    }
  }

  for (const faq of faqs) {
    if (matchesQuery([faq.question, faq.answer], normalized)) {
      results.push({
        id: faq.id,
        type: "faq",
        title: faq.question,
        description: faq.answer,
        href: "/faq",
        context: "پرسش متداول",
      });
    }
  }

  return results;
}

export const searchResultTypeLabels: Record<SearchResult["type"], string> = {
  service: "خدمت",
  package: "بسته",
  industry: "حوزه فعالیت",
  portfolio: "نمونه‌کار",
  article: "مقاله",
  faq: "پرسش متداول",
};
