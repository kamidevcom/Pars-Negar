import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { packages as localPackages } from "@/data/packages";
import { services as localServices } from "@/data/services";
import { getDatabase } from "@/lib/server/database";
import type { Package, PackageInclude, Service } from "@/lib/types";

interface ServiceRow {
  slug: string;
  category_slug: Service["categorySlug"];
  content: Omit<Service, "relatedServiceSlugs" | "timeline" | "priceType" | "priceAmount">;
  timeline: string | null;
  price_type: "fixed" | "from" | "quote";
  price_amount: number | string | null;
  is_featured: boolean;
  updated_at: string | Date;
}

interface PackageRow {
  slug: string;
  content: Omit<Package, "includes" | "relatedPackageSlugs">;
  is_featured: boolean;
  updated_at: string | Date;
}

interface PackageItemRow {
  package_slug: string;
  service_slug: string | null;
  title: string;
  description: string;
  sort_order: number;
}

// Prefer the bundled catalog (with prices) when the database is unreachable —
// especially during Docker image builds before runtime env is available.
const fallbackServices: Service[] = localServices;

export async function readServicesFromDatabase(): Promise<Service[]> {
  "use cache";
  cacheTag("service-catalog");
  if (!process.env.DATABASE_URL && process.env.NODE_ENV === "development") {
    cacheLife("hours");
    console.warn("[catalog] DATABASE_URL is not configured; using local service data for development.");
    return localServices;
  }
  try {
    const sql = getDatabase();
    const [serviceRows, relationRows] = await Promise.all([
      sql`SELECT slug, category_slug, content, timeline, price_type, price_amount, is_featured, updated_at
          FROM service_catalog WHERE is_active = TRUE ORDER BY category_slug, sort_order`,
      sql`SELECT service_slug, related_service_slug FROM service_relations ORDER BY sort_order`,
    ]);
    const related = new Map<string, string[]>();
    for (const row of relationRows as unknown as { service_slug: string; related_service_slug: string }[]) {
      const list = related.get(row.service_slug) ?? [];
      list.push(row.related_service_slug);
      related.set(row.service_slug, list);
    }
    cacheLife("hours");
    const localBySlug = new Map(localServices.map((service) => [service.slug, service]));
    const fromDatabase = (serviceRows as unknown as ServiceRow[]).map((row) => {
      const local = localBySlug.get(row.slug);
      return {
        ...row.content,
        // Prefer bundled SEO/copy fixes so production tracks the codebase.
        ...(local?.seoTitle ? { seoTitle: local.seoTitle } : {}),
        ...(local?.seoDescription ? { seoDescription: local.seoDescription } : {}),
        ...(local?.pricingNote ? { pricingNote: local.pricingNote } : {}),
        ...(local?.intro ? { intro: local.intro } : {}),
        slug: row.slug,
        categorySlug: row.category_slug,
        timeline: row.timeline ?? local?.timeline ?? undefined,
        // Prefer bundled price when set so site pricing tracks the codebase.
        priceType: local?.priceType ?? row.price_type,
        priceAmount:
          local?.priceAmount !== undefined
            ? local.priceAmount
            : row.price_amount === null
              ? undefined
              : Number(row.price_amount),
        featured: row.is_featured,
        relatedServiceSlugs: related.get(row.slug) ?? local?.relatedServiceSlugs ?? [],
        updatedAt: local?.updatedAt ?? new Date(row.updated_at).toISOString(),
      } satisfies Service;
    });

    // Services added in code but not yet synced to service_catalog still appear.
    const databaseSlugs = new Set(fromDatabase.map((service) => service.slug));
    const localOnly = localServices.filter((service) => !databaseSlugs.has(service.slug));
    return [...fromDatabase, ...localOnly];
  } catch (error) {
    cacheLife("minutes");
    console.error("[catalog] Could not read services; using the bundled catalog.", error);
    return fallbackServices;
  }
}

export async function readPackagesFromDatabase(): Promise<Package[]> {
  "use cache";
  cacheTag("package-catalog");
  if (!process.env.DATABASE_URL && process.env.NODE_ENV === "development") {
    cacheLife("hours");
    console.warn("[catalog] DATABASE_URL is not configured; using local package data for development.");
    return localPackages;
  }
  try {
    const sql = getDatabase();
    const [packageRows, itemRows, relationRows] = await Promise.all([
      sql`SELECT slug, content, is_featured, updated_at FROM package_catalog
          WHERE is_active = TRUE ORDER BY sort_order`,
      sql`SELECT package_slug, service_slug, title, description, sort_order
          FROM package_items ORDER BY package_slug, sort_order`,
      sql`SELECT package_slug, related_package_slug FROM package_relations ORDER BY sort_order`,
    ]);
    const itemsByPackage = new Map<string, PackageInclude[]>();
    for (const row of itemRows as unknown as PackageItemRow[]) {
      const list = itemsByPackage.get(row.package_slug) ?? [];
      list.push({ title: row.title, description: row.description, serviceSlug: row.service_slug ?? undefined });
      itemsByPackage.set(row.package_slug, list);
    }
    const related = new Map<string, string[]>();
    for (const row of relationRows as unknown as { package_slug: string; related_package_slug: string }[]) {
      const list = related.get(row.package_slug) ?? [];
      list.push(row.related_package_slug);
      related.set(row.package_slug, list);
    }
    cacheLife("hours");
    return (packageRows as unknown as PackageRow[]).map((row) => ({
      ...row.content,
      slug: row.slug,
      featured: row.is_featured,
      includes: itemsByPackage.get(row.slug) ?? [],
      relatedPackageSlugs: related.get(row.slug) ?? [],
      updatedAt: new Date(row.updated_at).toISOString(),
    }));
  } catch (error) {
    cacheLife("minutes");
    console.error("[catalog] Could not read packages; using the bundled catalog.", error);
    return localPackages;
  }
}
