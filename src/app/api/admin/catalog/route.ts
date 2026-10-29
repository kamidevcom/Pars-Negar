import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { categories } from "@/data/categories";
import { getDatabase } from "@/lib/server/database";
import { writeAdminAudit } from "@/lib/server/admin-audit";
import { isAdminRequest, isSameOriginRequest } from "@/lib/server/admin-auth";
import type { PackageInclude, Service, ServiceCategorySlug } from "@/lib/types";

type CatalogKind = "service" | "package";
type PriceType = "fixed" | "from" | "quote";

interface ServiceInput {
  slug: string;
  categorySlug: ServiceCategorySlug;
  title: string;
  summary: string;
  intro: string[];
  problems: string[];
  useCases: string[];
  deliverables: string[];
  timeline: string;
  priceType: PriceType;
  priceAmount: number | null;
  pricingNote: string;
  relatedServiceSlugs: string[];
  featured: boolean;
  active: boolean;
  sortOrder: number;
}

interface PackageInput {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  idealFor: string[];
  problems: string[];
  includes: PackageInclude[];
  optionalAddOns: string[];
  scopeNotes: string[];
  pricingNote: string;
  relatedPackageSlugs: string[];
  featured: boolean;
  active: boolean;
  sortOrder: number;
}

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(value: unknown, label: string, maxLength = 4_000) {
  if (typeof value !== "string") throw new Error(`${label} معتبر نیست.`);
  const normalized = value.trim();
  if (!normalized || normalized.length > maxLength) throw new Error(`${label} الزامی است و باید کمتر از ${maxLength} نویسه باشد.`);
  return normalized;
}

function readOptionalText(value: unknown, label: string, maxLength = 500) {
  if (value === undefined || value === null || value === "") return "";
  if (typeof value !== "string" || value.trim().length > maxLength) throw new Error(`${label} معتبر نیست.`);
  return value.trim();
}

function readLines(value: unknown, label: string, { required = false, maxItems = 30 } = {}) {
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) throw new Error(`${label} معتبر نیست.`);
  const lines = value.map((item) => (item as string).trim()).filter(Boolean);
  if (lines.length > maxItems || (required && lines.length === 0) || lines.some((line) => line.length > 2_000)) {
    throw new Error(`${label} را بررسی کنید.`);
  }
  return lines;
}

function readSlug(value: unknown) {
  if (typeof value !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
    throw new Error("شناسهٔ انگلیسی باید فقط شامل حروف کوچک، عدد و خط تیره باشد.");
  }
  return value;
}

function readSlugList(value: unknown, label: string, ownSlug: string) {
  if (!Array.isArray(value) || value.length > 40) throw new Error(`${label} معتبر نیست.`);
  const values = value.map(readSlug);
  if (new Set(values).size !== values.length || values.includes(ownSlug)) throw new Error(`${label} تکراری یا نامعتبر است.`);
  return values;
}

function readBoolean(value: unknown, label: string) {
  if (typeof value !== "boolean") throw new Error(`${label} معتبر نیست.`);
  return value;
}

function readSortOrder(value: unknown) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 0 || number > 100_000) throw new Error("ترتیب نمایش باید عددی مثبت باشد.");
  return number;
}

function parseService(value: unknown): ServiceInput {
  if (!isRecord(value)) throw new Error("اطلاعات خدمت معتبر نیست.");
  const slug = readSlug(value.slug);
  const categorySlug = value.categorySlug;
  if (typeof categorySlug !== "string" || !categories.some((category) => category.slug === categorySlug)) {
    throw new Error("دسته‌بندی انتخاب‌شده معتبر نیست.");
  }
  const priceType = value.priceType;
  if (priceType !== "fixed" && priceType !== "from" && priceType !== "quote") throw new Error("نوع قیمت‌گذاری معتبر نیست.");
  const amount = value.priceAmount === "" || value.priceAmount === null || value.priceAmount === undefined
    ? null
    : Number(value.priceAmount);
  if (amount !== null && (!Number.isSafeInteger(amount) || amount < 0)) throw new Error("مبلغ باید عددی صحیح و غیرمنفی باشد.");
  if (priceType !== "quote" && amount === null) throw new Error("برای قیمت ثابت یا «شروع از»، مبلغ را وارد کنید.");
  return {
    slug,
    categorySlug: categorySlug as ServiceCategorySlug,
    title: readText(value.title, "عنوان", 160),
    summary: readText(value.summary, "خلاصه", 1_000),
    intro: readLines(value.intro, "معرفی", { required: true }),
    problems: readLines(value.problems, "مسئله‌ها"),
    useCases: readLines(value.useCases, "موارد استفاده"),
    deliverables: readLines(value.deliverables, "خروجی‌ها"),
    timeline: readOptionalText(value.timeline, "زمان اجرا", 240),
    priceType,
    priceAmount: priceType === "quote" ? null : amount,
    pricingNote: readText(value.pricingNote, "توضیح قیمت", 1_000),
    relatedServiceSlugs: readSlugList(value.relatedServiceSlugs, "خدمات مرتبط", slug),
    featured: readBoolean(value.featured, "وضعیت ویژه"),
    active: readBoolean(value.active, "وضعیت انتشار"),
    sortOrder: readSortOrder(value.sortOrder),
  };
}

function parsePackage(value: unknown): PackageInput {
  if (!isRecord(value)) throw new Error("اطلاعات بسته معتبر نیست.");
  const slug = readSlug(value.slug);
  if (!Array.isArray(value.includes) || value.includes.length > 40) throw new Error("فهرست اقلام بسته معتبر نیست.");
  const includes = value.includes.map((item): PackageInclude => {
    if (!isRecord(item)) throw new Error("یکی از اقلام بسته معتبر نیست.");
    const serviceSlug = item.serviceSlug ? readSlug(item.serviceSlug) : undefined;
    return {
      title: readText(item.title, "عنوان قلم بسته", 160),
      description: readText(item.description, "توضیح قلم بسته", 1_000),
      ...(serviceSlug ? { serviceSlug } : {}),
    };
  });
  return {
    slug,
    title: readText(value.title, "عنوان", 160),
    tagline: readText(value.tagline, "شعار بسته", 240),
    summary: readText(value.summary, "خلاصه", 1_000),
    idealFor: readLines(value.idealFor, "مناسب برای", { required: true }),
    problems: readLines(value.problems, "نیازها"),
    includes,
    optionalAddOns: readLines(value.optionalAddOns, "افزودنی‌ها"),
    scopeNotes: readLines(value.scopeNotes, "نکات محدودهٔ بسته"),
    pricingNote: readText(value.pricingNote, "توضیح قیمت", 1_000),
    relatedPackageSlugs: readSlugList(value.relatedPackageSlugs, "بسته‌های مرتبط", slug),
    featured: readBoolean(value.featured, "وضعیت ویژه"),
    active: readBoolean(value.active, "وضعیت انتشار"),
    sortOrder: readSortOrder(value.sortOrder),
  };
}

async function readBody(request: NextRequest) {
  if (Number(request.headers.get("content-length") ?? 0) > 200_000) throw new Error("حجم اطلاعات بیش از حد مجاز است.");
  const raw = await request.text();
  if (Buffer.byteLength(raw, "utf8") > 200_000) throw new Error("حجم اطلاعات بیش از حد مجاز است.");
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    throw new Error("ساختار اطلاعات معتبر نیست.");
  }
}

async function ensureReferences(kind: CatalogKind, input: ServiceInput | PackageInput, sql: ReturnType<typeof getDatabase>) {
  if (kind === "service") {
    const service = input as ServiceInput;
    if (!service.relatedServiceSlugs.length) return true;
    const rows = await sql`SELECT slug FROM service_catalog WHERE slug = ANY(${service.relatedServiceSlugs}::text[])`;
    return rows.length === service.relatedServiceSlugs.length;
  }
  const pkg = input as PackageInput;
  const serviceSlugs = [...new Set(pkg.includes.map((item) => item.serviceSlug).filter((slug): slug is string => Boolean(slug)))];
  const [serviceRows, packageRows] = await Promise.all([
    serviceSlugs.length ? sql`SELECT slug FROM service_catalog WHERE slug = ANY(${serviceSlugs}::text[])` : Promise.resolve([]),
    pkg.relatedPackageSlugs.length ? sql`SELECT slug FROM package_catalog WHERE slug = ANY(${pkg.relatedPackageSlugs}::text[])` : Promise.resolve([]),
  ]);
  return serviceRows.length === serviceSlugs.length && packageRows.length === pkg.relatedPackageSlugs.length;
}

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای مدیریت کاتالوگ وارد پنل شوید." }, 401);
  if (!process.env.DATABASE_URL) return json({ error: "برای مدیریت کاتالوگ، DATABASE_URL را در محیط سرور تنظیم کنید." }, 503);
  try {
    const sql = getDatabase();
    const [serviceRows, serviceRelationRows, packageRows, packageItemRows, packageRelationRows] = await Promise.all([
      sql`SELECT slug, category_slug, sort_order, content, timeline, price_type, price_amount, is_featured, is_active FROM service_catalog ORDER BY category_slug, sort_order, slug`,
      sql`SELECT service_slug, related_service_slug FROM service_relations ORDER BY service_slug, sort_order`,
      sql`SELECT slug, sort_order, content, is_featured, is_active FROM package_catalog ORDER BY sort_order, slug`,
      sql`SELECT package_slug, service_slug, title, description, sort_order FROM package_items ORDER BY package_slug, sort_order`,
      sql`SELECT package_slug, related_package_slug FROM package_relations ORDER BY package_slug, sort_order`,
    ]);

    const serviceRelations = new Map<string, string[]>();
    for (const row of serviceRelationRows as unknown as { service_slug: string; related_service_slug: string }[]) {
      serviceRelations.set(row.service_slug, [...(serviceRelations.get(row.service_slug) ?? []), row.related_service_slug]);
    }
    const packageItems = new Map<string, PackageInclude[]>();
    for (const row of packageItemRows as unknown as { package_slug: string; service_slug: string | null; title: string; description: string; sort_order: number }[]) {
      packageItems.set(row.package_slug, [...(packageItems.get(row.package_slug) ?? []), { title: row.title, description: row.description, ...(row.service_slug ? { serviceSlug: row.service_slug } : {}) }]);
    }
    const packageRelations = new Map<string, string[]>();
    for (const row of packageRelationRows as unknown as { package_slug: string; related_package_slug: string }[]) {
      packageRelations.set(row.package_slug, [...(packageRelations.get(row.package_slug) ?? []), row.related_package_slug]);
    }

    const services = (serviceRows as unknown as { slug: string; category_slug: Service["categorySlug"]; sort_order: number; content: Omit<Service, "slug" | "categorySlug" | "relatedServiceSlugs" | "timeline" | "priceType" | "priceAmount" | "featured">; timeline: string | null; price_type: PriceType; price_amount: number | string | null; is_featured: boolean; is_active: boolean }[]).map((row) => ({
      ...row.content,
      slug: row.slug,
      categorySlug: row.category_slug,
      timeline: row.timeline ?? "",
      priceType: row.price_type,
      priceAmount: row.price_amount === null ? null : Number(row.price_amount),
      featured: row.is_featured,
      isActive: row.is_active,
      sortOrder: row.sort_order,
      relatedServiceSlugs: serviceRelations.get(row.slug) ?? [],
    }));
    const packages = (packageRows as unknown as { slug: string; sort_order: number; content: Record<string, unknown>; is_featured: boolean; is_active: boolean }[]).map((row) => ({
      ...row.content,
      slug: row.slug,
      featured: row.is_featured,
      isActive: row.is_active,
      sortOrder: row.sort_order,
      includes: packageItems.get(row.slug) ?? [],
      relatedPackageSlugs: packageRelations.get(row.slug) ?? [],
    }));
    return json({ services, packages, categories, migrationRequired: false });
  } catch {
    return json({ error: "خواندن کاتالوگ ممکن نشد. مطمئن شوید مهاجرت 0003 روی پایگاه داده اجرا شده است." }, 503);
  }
}

async function mutateCatalog(request: NextRequest, kind: CatalogKind, method: "POST" | "PATCH") {
  if (!isAdminRequest(request)) return json({ error: "برای مدیریت کاتالوگ وارد پنل شوید." }, 401);
  if (!isSameOriginRequest(request)) return json({ error: "درخواست معتبر نیست." }, 403);
  if (!process.env.DATABASE_URL) return json({ error: "برای مدیریت کاتالوگ، DATABASE_URL را در محیط سرور تنظیم کنید." }, 503);

  let input: ServiceInput | PackageInput;
  try {
    const body = await readBody(request);
    input = kind === "service" ? parseService(body) : parsePackage(body);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "اطلاعات کاتالوگ معتبر نیست." }, 422);
  }

  try {
    const sql = getDatabase();
    const table = kind === "service" ? "service_catalog" : "package_catalog";
    const existing = await sql`SELECT slug FROM ${sql.unsafe(table)} WHERE slug = ${input.slug}`;
    if (method === "POST" && existing.length) return json({ error: "این شناسه از قبل استفاده شده است." }, 409);
    if (method === "PATCH" && !existing.length) return json({ error: "موردی با این شناسه پیدا نشد." }, 404);
    if (!(await ensureReferences(kind, input, sql))) return json({ error: "یکی از خدمات یا بسته‌های مرتبط پیدا نشد." }, 422);

    const slug = input.slug;
    let queries;
    if (kind === "service") {
      const service = input as ServiceInput;
      const content = {
        id: `srv-${service.slug}`,
        title: service.title,
        summary: service.summary,
        intro: service.intro,
        problems: service.problems,
        useCases: service.useCases,
        deliverables: service.deliverables,
        pricingNote: service.pricingNote,
      };
      queries = method === "POST" ? [
        sql`INSERT INTO service_catalog (slug, category_slug, sort_order, content, timeline, price_type, price_amount, is_featured, is_active)
            VALUES (${service.slug}, ${service.categorySlug}, ${service.sortOrder}, ${JSON.stringify(content)}::jsonb, ${service.timeline || null}, ${service.priceType}, ${service.priceAmount}, ${service.featured}, ${service.active})`,
        ...service.relatedServiceSlugs.map((relatedSlug, index) => sql`INSERT INTO service_relations (service_slug, related_service_slug, sort_order) VALUES (${service.slug}, ${relatedSlug}, ${index})`),
      ] : [
        sql`UPDATE service_catalog SET category_slug = ${service.categorySlug}, sort_order = ${service.sortOrder}, content = ${JSON.stringify(content)}::jsonb, timeline = ${service.timeline || null}, price_type = ${service.priceType}, price_amount = ${service.priceAmount}, is_featured = ${service.featured}, is_active = ${service.active}, updated_at = NOW() WHERE slug = ${service.slug}`,
        sql`DELETE FROM service_relations WHERE service_slug = ${service.slug}`,
        ...service.relatedServiceSlugs.map((relatedSlug, index) => sql`INSERT INTO service_relations (service_slug, related_service_slug, sort_order) VALUES (${service.slug}, ${relatedSlug}, ${index})`),
      ];
    } else {
      const pkg = input as PackageInput;
      const content = {
        id: `pkg-${pkg.slug}`,
        title: pkg.title,
        tagline: pkg.tagline,
        summary: pkg.summary,
        idealFor: pkg.idealFor,
        problems: pkg.problems,
        optionalAddOns: pkg.optionalAddOns,
        scopeNotes: pkg.scopeNotes,
        pricingNote: pkg.pricingNote,
      };
      const itemQueries = pkg.includes.map((item, index) => sql`INSERT INTO package_items (package_slug, service_slug, title, description, sort_order) VALUES (${pkg.slug}, ${item.serviceSlug ?? null}, ${item.title}, ${item.description}, ${index})`);
      const relationQueries = pkg.relatedPackageSlugs.map((relatedSlug, index) => sql`INSERT INTO package_relations (package_slug, related_package_slug, sort_order) VALUES (${pkg.slug}, ${relatedSlug}, ${index})`);
      queries = method === "POST" ? [
        sql`INSERT INTO package_catalog (slug, sort_order, content, is_featured, is_active) VALUES (${pkg.slug}, ${pkg.sortOrder}, ${JSON.stringify(content)}::jsonb, ${pkg.featured}, ${pkg.active})`,
        ...itemQueries,
        ...relationQueries,
      ] : [
        sql`UPDATE package_catalog SET sort_order = ${pkg.sortOrder}, content = ${JSON.stringify(content)}::jsonb, is_featured = ${pkg.featured}, is_active = ${pkg.active}, updated_at = NOW() WHERE slug = ${pkg.slug}`,
        sql`DELETE FROM package_items WHERE package_slug = ${pkg.slug}`,
        sql`DELETE FROM package_relations WHERE package_slug = ${pkg.slug}`,
        ...itemQueries,
        ...relationQueries,
      ];
    }

    await sql.transaction(queries);
    await writeAdminAudit(`catalog.${method.toLowerCase()}`, kind, slug, { published: input.active });
    revalidateTag("service-catalog", { expire: 0 });
    revalidateTag("package-catalog", { expire: 0 });
    return json({ saved: true, kind, slug });
  } catch {
    return json({ error: "ذخیره کاتالوگ انجام نشد. پایگاه داده و مهاجرت 0003 را بررسی کنید." }, 503);
  }
}

export async function POST(request: NextRequest) {
  const kind = request.nextUrl.searchParams.get("kind");
  if (kind !== "service" && kind !== "package") return json({ error: "نوع کاتالوگ معتبر نیست." }, 400);
  return mutateCatalog(request, kind, "POST");
}

export async function PATCH(request: NextRequest) {
  const kind = request.nextUrl.searchParams.get("kind");
  if (kind !== "service" && kind !== "package") return json({ error: "نوع کاتالوگ معتبر نیست." }, 400);
  return mutateCatalog(request, kind, "PATCH");
}
