import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/server/database";
import { writeAdminAudit } from "@/lib/server/admin-audit";
import { isAdminRequest, isSameOriginRequest } from "@/lib/server/admin-auth";
import { customerTypeOptions, type CustomerType } from "@/lib/customer-types";

const customerTypes = customerTypeOptions.map(({ value }) => value);
const contactChannels = ["phone", "sms", "telegram", "eitaa", "bale", "instagram", "whatsapp", "email", "other"] as const;

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function parseCustomer(body: unknown) {
  if (!body || typeof body !== "object") return null;
  const value = body as Record<string, unknown>;
  const fullName = typeof value.fullName === "string" ? value.fullName.trim() : "";
  const mobile = typeof value.mobile === "string" ? value.mobile.trim() : "";
  const email = typeof value.email === "string" ? value.email.trim() : "";
  const customerType = typeof value.customerType === "string" ? value.customerType : "";
  const companyName = typeof value.companyName === "string" ? value.companyName.trim() : "";
  const address = typeof value.address === "string" ? value.address.trim() : "";
  const notes = typeof value.notes === "string" ? value.notes.trim() : "";
  const contactChannel = typeof value.contactChannel === "string" ? value.contactChannel : "";

  if (fullName.length < 2 || fullName.length > 160) return null;
  if (mobile.length < 7 || mobile.length > 32) return null;
  if (email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return null;
  if (!customerTypes.includes(customerType as CustomerType)) return null;
  if (contactChannel && !contactChannels.includes(contactChannel as (typeof contactChannels)[number])) return null;
  if (companyName.length > 160 || address.length > 1000 || notes.length > 2000) return null;

  return { fullName, mobile, email: email || null, customerType, contactChannel: contactChannel || null, companyName: companyName || null, address: address || null, notes: notes || null };
}

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای مشاهده مشتریان وارد پنل شوید." }, 401);
  const query = request.nextUrl.searchParams.get("q")?.trim().slice(0, 120) || null;
  const includeInactive = request.nextUrl.searchParams.get("includeInactive") === "1";

  try {
    const sql = getDatabase();
    const [customers, totals] = await Promise.all([
      sql`SELECT id, full_name AS "fullName", mobile, email, customer_type AS "customerType",
                 company_name AS "companyName", contact_channel AS "contactChannel", address, notes, is_active AS "isActive",
                 created_at AS "createdAt", updated_at AS "updatedAt"
          FROM print_customers
          WHERE (${includeInactive}::boolean OR is_active = TRUE)
            AND (${query}::text IS NULL OR full_name ILIKE '%' || ${query} || '%'
              OR mobile ILIKE '%' || ${query} || '%' OR COALESCE(company_name, '') ILIKE '%' || ${query} || '%')
          ORDER BY is_active DESC, full_name ASC LIMIT 100`,
      sql`SELECT COUNT(*)::integer AS count FROM print_customers WHERE is_active = TRUE`,
    ]);
    return json({ customers, activeCount: Number(totals[0]?.count ?? 0) });
  } catch {
    return json({ error: "دریافت مشتریان با خطا روبه‌رو شد." }, 503);
  }
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای ثبت مشتری وارد پنل شوید." }, 401);
  if (!isSameOriginRequest(request)) return json({ error: "درخواست معتبر نیست." }, 403);
  let body: unknown;
  try { body = await request.json(); } catch { return json({ error: "درخواست معتبر نیست." }, 400); }
  const customer = parseCustomer(body);
  if (!customer) return json({ error: "نام و نام خانوادگی، شماره موبایل و نوع مشتری الزامی هستند و سایر اطلاعات باید معتبر باشند." }, 422);

  try {
    const sql = getDatabase();
    const rows = await sql`INSERT INTO print_customers
      (full_name, mobile, email, customer_type, contact_channel, company_name, address, notes)
      VALUES (${customer.fullName}, ${customer.mobile}, ${customer.email}, ${customer.customerType}, ${customer.contactChannel}, ${customer.companyName}, ${customer.address}, ${customer.notes})
      RETURNING id, full_name AS "fullName", mobile, email, customer_type AS "customerType",
        company_name AS "companyName", contact_channel AS "contactChannel", address, notes, is_active AS "isActive"`;
    const created = rows[0];
    await writeAdminAudit("print_customer.created", "print_customer", String(created.id));
    return json({ customer: created }, 201);
  } catch {
    return json({ error: "ثبت مشتری انجام نشد." }, 503);
  }
}

export async function PATCH(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای ویرایش مشتری وارد پنل شوید." }, 401);
  if (!isSameOriginRequest(request)) return json({ error: "درخواست معتبر نیست." }, 403);
  let body: unknown;
  try { body = await request.json(); } catch { return json({ error: "درخواست معتبر نیست." }, 400); }
  if (!body || typeof body !== "object") return json({ error: "اطلاعات مشتری معتبر نیست." }, 422);
  const value = body as Record<string, unknown>;
  if (typeof value.id !== "string" || !value.id) return json({ error: "شناسه مشتری معتبر نیست." }, 422);
  const customer = parseCustomer(value);
  if (!customer || typeof value.isActive !== "boolean") return json({ error: "نام و نام خانوادگی، شماره موبایل و نوع مشتری الزامی هستند و سایر اطلاعات باید معتبر باشند." }, 422);

  try {
    const sql = getDatabase();
    const rows = await sql`UPDATE print_customers SET
      full_name = ${customer.fullName}, mobile = ${customer.mobile}, email = ${customer.email},
      customer_type = ${customer.customerType}, contact_channel = ${customer.contactChannel}, company_name = ${customer.companyName},
      address = ${customer.address}, notes = ${customer.notes}, is_active = ${value.isActive}, updated_at = NOW()
      WHERE id = ${value.id}
      RETURNING id, full_name AS "fullName", mobile, email, customer_type AS "customerType",
        company_name AS "companyName", contact_channel AS "contactChannel", address, notes, is_active AS "isActive"`;
    if (!rows.length) return json({ error: "مشتری پیدا نشد." }, 404);
    await writeAdminAudit("print_customer.updated", "print_customer", value.id, { isActive: value.isActive });
    return json({ customer: rows[0] });
  } catch {
    return json({ error: "ذخیره تغییرات مشتری انجام نشد." }, 503);
  }
}
