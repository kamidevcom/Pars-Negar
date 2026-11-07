import { articles } from "@/data/articles";
import { businesses } from "@/data/businesses";
import { categories } from "@/data/categories";
import { faqs } from "@/data/faqs";
import { industries as allIndustries } from "@/data/industries";
import { portfolioProjects } from "@/data/portfolio";
import { processSteps, siteConfig } from "@/data/site-config";
import { readPackagesFromDatabase, readServicesFromDatabase } from "@/lib/server/catalog";
import { readManagedContent, readPublishedSiteText, type ManagedContentKind } from "@/lib/server/content";
import { readSiteSettings } from "@/lib/server/site-settings";
import type {
  Article,
  BusinessProfile,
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

const BLOG_LAUNCH_DATE = "2026-11-03";

function toTehranDate(value: string | Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));
}

const industries = allIndustries.filter((industry) =>
  ["real-estate", "beauty-salons"].includes(industry.slug),
);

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
  return mergeManagedContent("portfolio", portfolioProjects);
}

export async function getPortfolioProjectBySlug(
  slug: string,
): Promise<PortfolioProject | undefined> {
  return (await getPortfolioProjects()).find((project) => project.slug === slug);
}

export async function getFeaturedPortfolioProjects(): Promise<
  PortfolioProject[]
> {
  return (await getPortfolioProjects()).slice(0, 3);
}

export async function getArticles(): Promise<Article[]> {
  const sortedDefaults = [...articles].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
  const merged = await mergeManagedContent("article", sortedDefaults);
  return merged
    .map((article) => {
      const publishedAt = article.publishedAt < BLOG_LAUNCH_DATE
        ? BLOG_LAUNCH_DATE
        : article.publishedAt;
      const updatedAt = article.updatedAt && article.updatedAt < publishedAt
        ? publishedAt
        : article.updatedAt;
      return { ...article, publishedAt, updatedAt };
    })
    .sort(
      (a, b) =>
        new Date(b.updatedAt ?? b.publishedAt).getTime() -
        new Date(a.updatedAt ?? a.publishedAt).getTime(),
  );
}

export async function getFeaturedArticle(): Promise<Article | undefined> {
  const entries = await getArticles();
  return entries.find((article) => article.featured) ?? entries[0];
}

export async function getArticleBySlug(slug: string): Promise<Article | undefined> {
  return (await getArticles()).find((article) => article.slug === slug);
}

export async function getRelatedArticles(
  article: Article,
  limit = 3,
): Promise<Article[]> {
  const others = (await getArticles()).filter((item) => item.slug !== article.slug);
  const sameCategory = others.filter((item) => item.category === article.category);
  const rest = others.filter((item) => item.category !== article.category);
  return [...sameCategory, ...rest].slice(0, limit);
}

export async function getArticleCategoryNames(): Promise<string[]> {
  return Array.from(new Set((await getArticles()).map((article) => article.category)));
}

export async function getBusinesses(): Promise<BusinessProfile[]> {
  return businesses.filter((business) => !business.isDemo).sort(
    (a, b) =>
      new Date(b.updatedAt ?? b.publishedAt).getTime() -
      new Date(a.updatedAt ?? a.publishedAt).getTime(),
  );
}

export async function getBusinessBySlug(
  slug: string,
): Promise<BusinessProfile | undefined> {
  return (await getBusinesses()).find((business) => business.slug === slug);
}

export async function getBusinessIndustryNames(): Promise<string[]> {
  return Array.from(
    new Set((await getBusinesses()).map((business) => business.industry)),
  ).sort((a, b) => a.localeCompare(b, "fa"));
}

export async function getRelatedBusinesses(
  business: BusinessProfile,
  limit = 3,
): Promise<BusinessProfile[]> {
  const others = (await getBusinesses()).filter((item) => item.slug !== business.slug);
  const sameIndustry = others.filter((item) => item.industry === business.industry);
  const rest = others.filter((item) => item.industry !== business.industry);
  return [...sameIndustry, ...rest].slice(0, limit);
}

export async function getFaqs(): Promise<FAQItem[]> {
  const merged = await mergeManagedContent("faq", faqs);
  const localById = new Map(faqs.map((faq) => [faq.id, faq]));
  return merged.map((item) => {
    const local = localById.get(item.id);
    return local ? { ...item, ...local } : item;
  });
}

export async function getFaqsForService(
  service: Service,
  limit = 5,
): Promise<FAQItem[]> {
  const faqs = await getFaqs();
  const specific = faqs.filter((faq) => faq.serviceSlug === service.slug);
  const general = faqs.filter((faq) => !faq.serviceSlug && faq.category === "general");
  // Prefer service-specific pricing FAQs; only fall back to the shared pricing FAQ.
  const sharedPricing = faqs.filter(
    (faq) => !faq.serviceSlug && faq.category === "services-pricing" && faq.id === "faq-pricing",
  );
  return [...specific, ...general.slice(0, 1), ...sharedPricing.slice(0, specific.length ? 0 : 1)].slice(
    0,
    limit,
  );
}

export async function getFaqsForPackage(
  pkg: Package,
  limit = 5,
): Promise<FAQItem[]> {
  const faqs = await getFaqs();
  const specific = faqs.filter((faq) => faq.packageSlug === pkg.slug);
  const process = faqs.filter((faq) => faq.category === "process-timeline");
  const pricing = faqs.filter(
    (faq) => !faq.serviceSlug && faq.category === "services-pricing" && faq.id === "faq-pricing",
  );
  return [...specific, ...process.slice(0, 2), ...pricing.slice(0, 1)].slice(0, limit);
}

export async function getProcessSteps(): Promise<ProcessStep[]> {
  return processSteps;
}

export async function getManagedSiteText(): Promise<{ tagline: string; supportingTagline: string; description: string }> {
  const managed = await readPublishedSiteText();
  return {
    tagline: managed.tagline ?? siteConfig.tagline,
    supportingTagline: managed.supportingTagline ?? siteConfig.supportingTagline,
    description: managed.description ?? siteConfig.description,
  };
}

export async function getContactConfiguration() {
  return (await readSiteSettings()).contact;
}

async function mergeManagedContent<T extends { id: string }>(
  kind: ManagedContentKind,
  defaults: T[],
): Promise<T[]> {
  const rows = await readManagedContent(kind);
  const byId = new Map(rows.map((row) => [row.id, row]));
  const merged: { item: T; order: number }[] = [];
  for (const [index, item] of defaults.entries()) {
    const row = byId.get(item.id);
    if (!row) {
      merged.push({ item, order: index });
      continue;
    }
    byId.delete(item.id);
    if (row.is_published && !row.is_deleted) {
      const content = { ...item, ...row.content, id: row.id, slug: row.slug } as Record<string, unknown>;
      if (kind === "article" && row.updated_at) {
        content.updatedAt = toTehranDate(row.updated_at);
      }
      merged.push({ item: content as unknown as T, order: row.sort_order });
    }
  }
  for (const row of byId.values()) {
    if (row.is_published && !row.is_deleted) {
      const content = { ...row.content, id: row.id, slug: row.slug } as Record<string, unknown>;
      if (kind === "article" && row.updated_at) {
        content.updatedAt = toTehranDate(row.updated_at);
      }
      merged.push({ item: content as unknown as T, order: row.sort_order });
    }
  }
  return merged.sort((a, b) => a.order - b.order).map(({ item }) => item);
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

export function businessMatchesQuery(
  business: BusinessProfile,
  query: string,
): boolean {
  return matchesQuery(
    [
      business.name,
      business.nameEn ?? "",
      business.summary,
      business.industry,
      business.city ?? "",
      ...business.services,
    ],
    query,
  );
}

export async function searchContent(query: string): Promise<SearchResult[]> {
  const normalized = normalizeQuery(query);
  if (!normalized) return [];

  const results: SearchResult[] = [];
  const [managedProjects, managedArticles, managedFaqs, managedBusinesses] =
    await Promise.all([
      getPortfolioProjects(),
      getArticles(),
      getFaqs(),
      getBusinesses(),
    ]);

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

  for (const project of managedProjects) {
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

  for (const article of managedArticles) {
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

  for (const business of managedBusinesses) {
    if (businessMatchesQuery(business, normalized)) {
      results.push({
        id: business.id,
        type: "business",
        title: business.name,
        description: business.summary,
        href: `/businesses/${business.slug}`,
        context: business.industry,
      });
    }
  }

  for (const faq of managedFaqs) {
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
  business: "BIN",
  faq: "پرسش متداول",
};
