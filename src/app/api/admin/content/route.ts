import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { articles } from "@/data/articles";
import { faqs } from "@/data/faqs";
import { portfolioProjects } from "@/data/portfolio";
import { siteConfig } from "@/data/site-config";
import { getDatabase } from "@/lib/server/database";
import { writeAdminAudit } from "@/lib/server/admin-audit";
import { isAdminRequest, isSameOriginRequest } from "@/lib/server/admin-auth";
import type { ManagedContentKind, ManagedContentRow } from "@/lib/server/content";

const kinds: ManagedContentKind[] = ["article", "portfolio", "faq", "site_text"];
const BLOG_LAUNCH_DATE = "2026-11-03";
const siteTextDefaults = [
  { id: "siteTagline", slug: "tagline", content: { value: siteConfig.tagline } },
  { id: "siteSupportingTagline", slug: "supportingTagline", content: { value: siteConfig.supportingTagline } },
  { id: "siteDescription", slug: "description", content: { value: siteConfig.description } },
];
type AdminEntry = { kind: ManagedContentKind; id: string; slug: string; sortOrder: number; content: Record<string, unknown>; isPublished: boolean; isDeleted: boolean };

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function defaults(kind: ManagedContentKind): AdminEntry[] {
  if (kind === "article") return [...articles].sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()).map((content, sortOrder) => ({ kind, id: content.id, slug: content.slug, sortOrder, content: content as unknown as Record<string, unknown>, isPublished: true, isDeleted: false }));
  if (kind === "portfolio") return portfolioProjects.map((content, sortOrder) => ({ kind, id: content.id, slug: content.slug, sortOrder, content: content as unknown as Record<string, unknown>, isPublished: true, isDeleted: false }));
  if (kind === "faq") return faqs.map((content, sortOrder) => ({ kind, id: content.id, slug: content.id, sortOrder, content: content as unknown as Record<string, unknown>, isPublished: true, isDeleted: false }));
  return siteTextDefaults.map((entry, sortOrder) => ({ kind, ...entry, content: entry.content, sortOrder, isPublished: true, isDeleted: false }));
}

function normalizeAdminArticleContent(slug: string, content: Record<string, unknown>) {
  const fallback = articles.find((article) => article.slug === slug);
  const merged = { ...fallback, ...content };
  const publishedAt = String(merged.publishedAt ?? BLOG_LAUNCH_DATE);
  return {
    ...merged,
    publishedAt: publishedAt < BLOG_LAUNCH_DATE ? BLOG_LAUNCH_DATE : publishedAt,
    imageUrl: merged.imageUrl || fallback?.imageUrl,
  };
}

function mergeAdminEntries(kind: ManagedContentKind, dbRows: ManagedContentRow[]) {
  const rows = new Map(dbRows.filter((row) => row.kind === kind).map((row) => [row.id, row]));
  const result: AdminEntry[] = defaults(kind).map((base) => {
    const row = rows.get(base.id);
    if (!row) return base;
    rows.delete(base.id);
    return {
      kind,
      id: row.id,
      slug: row.slug,
      sortOrder: row.sort_order,
      content: kind === "article" ? normalizeAdminArticleContent(row.slug, row.content) : row.content,
      isPublished: row.is_published,
      isDeleted: row.is_deleted,
    };
  });
  for (const row of rows.values()) {
    result.push({
      kind,
      id: row.id,
      slug: row.slug,
      sortOrder: row.sort_order,
      content: kind === "article" ? normalizeAdminArticleContent(row.slug, row.content) : row.content,
      isPublished: row.is_published,
      isDeleted: row.is_deleted,
    });
  }
  return result.sort((a, b) => a.sortOrder - b.sortOrder || a.slug.localeCompare(b.slug));
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validText(value: unknown, max = 4000): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max;
}

function validLines(value: unknown): value is string[] {
  return Array.isArray(value) && value.length <= 50 && value.every((item) => typeof item === "string" && item.length <= 2000);
}

function validImageUrl(value: unknown) {
  return value === undefined || value === "" || (typeof value === "string" && value.length <= 2000 && (value.startsWith("https://") || (value.startsWith("/") && !value.startsWith("//"))));
}

function validateContent(kind: ManagedContentKind, value: unknown) {
  if (!record(value)) throw new Error("محتوا معتبر نیست.");
  if (kind === "site_text") {
    if (!validText(value.value, 2000)) throw new Error("متن باید بین ۱ تا ۲۰۰۰ نویسه باشد.");
    return { value: value.value.trim() };
  }
  if (kind === "faq") {
    if (!validText(value.question, 500) || !validText(value.answer, 4000)) throw new Error("سؤال و پاسخ را بررسی کنید.");
    if (!["general", "services-pricing", "process-timeline", "support-followup"].includes(String(value.category))) throw new Error("دسته پرسش معتبر نیست.");
    return { ...value, question: value.question.trim(), answer: value.answer.trim() };
  }
  if (!validText(value.title, 200) || !validText(value.summary ?? value.excerpt, 2000)) throw new Error("عنوان و خلاصه را بررسی کنید.");
  if (kind === "article") {
    if (!validText(value.excerpt, 2000) || !validText(value.category, 120) || !validText(value.author, 160)) throw new Error("اطلاعات مقاله را کامل کنید.");
    if (!Array.isArray(value.body) || value.body.length === 0 || value.body.length > 40 || value.body.some((section) => !record(section) || !validText(section.heading, 300) || !validLines(section.paragraphs) || (section.list !== undefined && !validLines(section.list)))) throw new Error("بخش‌های مقاله معتبر نیستند.");
    if (!validLines(value.relatedServiceSlugs) || !validText(value.publishedAt, 30) || !validImageUrl(value.imageUrl)) throw new Error("تاریخ، تصویر یا خدمات مرتبط معتبر نیست.");
    if (!Number.isInteger(Number(value.readingMinutes)) || Number(value.readingMinutes) < 1 || Number(value.readingMinutes) > 300 || (value.featured !== undefined && typeof value.featured !== "boolean")) throw new Error("زمان مطالعه یا وضعیت مقاله معتبر نیست.");
    const publishedAt = String(value.publishedAt);
    return {
      ...value,
      publishedAt: publishedAt < BLOG_LAUNCH_DATE ? BLOG_LAUNCH_DATE : publishedAt,
    };
  }
  if (!validText(value.projectType, 160) || !validText(value.year, 20) || !validLines(value.problem) || !validLines(value.objectives) || !validLines(value.solution) || !validLines(value.servicesDelivered) || !validLines(value.outcome)) throw new Error("بخش‌های نمونه‌کار را بررسی کنید.");
  if (!["design-brand", "print", "web-digital", "business-systems"].includes(String(value.categorySlug)) || typeof value.isDemonstration !== "boolean") throw new Error("دسته یا وضعیت نمونه‌کار معتبر نیست.");
  if (!record(value.visual) || ![1, 2, 3, 4, 5, 6].includes(Number(value.visual.pattern)) || !["navy", "blue", "slate", "teal"].includes(String(value.visual.tone)) || !validImageUrl(value.imageUrl)) throw new Error("ظاهر یا تصویر نمونه‌کار معتبر نیست.");
  return value;
}

function readSlug(value: unknown, allowTextKey = false) {
  if (typeof value !== "string" || !(allowTextKey ? /^[A-Za-z][A-Za-z0-9]*$/.test(value) : /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value))) {
    throw new Error("شناسه معتبر نیست.");
  }
  return value;
}

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای مدیریت محتوا وارد پنل شوید." }, 401);
  if (!process.env.DATABASE_URL) return json({ error: "برای مدیریت محتوا، DATABASE_URL را تنظیم کنید." }, 503);
  try {
    const sql = getDatabase();
    const rows = await sql`SELECT kind, id, slug, sort_order, content, is_published, is_deleted FROM site_content_entries ORDER BY kind, sort_order, slug` as unknown as ManagedContentRow[];
    return json({ entries: kinds.flatMap((kind) => mergeAdminEntries(kind, rows)), migrationRequired: false });
  } catch {
    return json({ error: "خواندن محتوا ممکن نشد. مهاجرت 0004 را روی پایگاه داده اجرا کنید." }, 503);
  }
}

async function save(request: NextRequest, method: "POST" | "PATCH") {
  if (!isAdminRequest(request)) return json({ error: "برای مدیریت محتوا وارد پنل شوید." }, 401);
  if (!isSameOriginRequest(request)) return json({ error: "درخواست معتبر نیست." }, 403);
  if (!process.env.DATABASE_URL) return json({ error: "برای مدیریت محتوا، DATABASE_URL را تنظیم کنید." }, 503);
  let kind: ManagedContentKind;
  let id: string;
  let slug: string;
  let content: Record<string, unknown>;
  let sortOrder: number;
  let isPublished: boolean;
  try {
    const body = await request.json();
    if (!record(body) || !kinds.includes(body.kind as ManagedContentKind)) throw new Error("نوع محتوا معتبر نیست.");
    kind = body.kind as ManagedContentKind;
    id = readSlug(body.id, kind === "site_text");
    slug = readSlug(body.slug, kind === "site_text");
    content = validateContent(kind, body.content);
    sortOrder = Number(body.sortOrder);
    if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 100000) throw new Error("ترتیب نمایش باید عدد صحیح نامنفی باشد.");
    if (typeof body.isPublished !== "boolean") throw new Error("وضعیت انتشار معتبر نیست.");
    isPublished = body.isPublished;
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "اطلاعات محتوا معتبر نیست." }, 422);
  }
  try {
    const sql = getDatabase();
    if (defaults(kind).some((entry) => entry.slug === slug && entry.id !== id)) {
      return json({ error: "این اسلاگ از قبل در محتوای سایت استفاده شده است." }, 409);
    }
    const slugRows = await sql`SELECT id FROM site_content_entries WHERE kind = ${kind} AND slug = ${slug} AND id <> ${id}`;
    if (slugRows.length) return json({ error: "این اسلاگ از قبل استفاده شده است." }, 409);
    const rows = await sql`SELECT id FROM site_content_entries WHERE kind = ${kind} AND id = ${id}`;
    if (method === "POST" && rows.length) return json({ error: "این محتوا قبلاً ثبت شده است." }, 409);
    if (method === "PATCH" && !rows.length && !defaults(kind).some((entry) => entry.id === id)) return json({ error: "محتوا پیدا نشد." }, 404);
    await sql`INSERT INTO site_content_entries (kind, id, slug, sort_order, content, is_published, is_deleted)
      VALUES (${kind}, ${id}, ${slug}, ${sortOrder}, ${JSON.stringify(content)}::jsonb, ${isPublished}, FALSE)
      ON CONFLICT (kind, id) DO UPDATE SET slug = EXCLUDED.slug, sort_order = EXCLUDED.sort_order,
      content = EXCLUDED.content, is_published = EXCLUDED.is_published, is_deleted = FALSE, updated_at = NOW()`;
    await writeAdminAudit(`content.${method.toLowerCase()}`, kind, id, { slug, published: isPublished });
    revalidateTag(`site-content-${kind}`, { expire: 0 });
    return json({ saved: true, kind, id, slug });
  } catch {
    return json({ error: "ذخیره انجام نشد. احتمالاً شناسه عمومی تکراری است یا مهاجرت 0004 اجرا نشده است." }, 503);
  }
}

export async function POST(request: NextRequest) { return save(request, "POST"); }
export async function PATCH(request: NextRequest) { return save(request, "PATCH"); }

export async function DELETE(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای مدیریت محتوا وارد پنل شوید." }, 401);
  if (!isSameOriginRequest(request)) return json({ error: "درخواست معتبر نیست." }, 403);
  if (!process.env.DATABASE_URL) return json({ error: "برای مدیریت محتوا، DATABASE_URL را تنظیم کنید." }, 503);
  try {
    const body = await request.json();
    if (!record(body) || !kinds.includes(body.kind as ManagedContentKind)) return json({ error: "نوع محتوا معتبر نیست." }, 422);
    const kind = body.kind as ManagedContentKind;
    let id: string;
    try { id = readSlug(body.id, kind === "site_text"); }
    catch (error) { return json({ error: error instanceof Error ? error.message : "شناسه معتبر نیست." }, 422); }
    const sql = getDatabase();
    const rows = await sql`SELECT id FROM site_content_entries WHERE kind = ${kind} AND id = ${id}`;
    if (!rows.length) {
      const base = defaults(kind).find((entry) => entry.id === id);
      if (!base) return json({ error: "محتوا پیدا نشد." }, 404);
      await sql`INSERT INTO site_content_entries (kind, id, slug, sort_order, content, is_published, is_deleted)
        VALUES (${kind}, ${id}, ${base.slug}, ${base.sortOrder}, ${JSON.stringify(base.content)}::jsonb, FALSE, TRUE)`;
    } else {
      await sql`UPDATE site_content_entries SET is_published = FALSE, is_deleted = TRUE, updated_at = NOW() WHERE kind = ${kind} AND id = ${id}`;
    }
    await writeAdminAudit("content.deleted", kind, id);
    revalidateTag(`site-content-${kind}`, { expire: 0 });
    return json({ deleted: true, kind, id });
  } catch {
    return json({ error: "حذف محتوا انجام نشد." }, 503);
  }
}
