import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/server/database";
import { writeAdminAudit } from "@/lib/server/admin-audit";
import { isAdminRequest, isSameOriginRequest } from "@/lib/server/admin-auth";

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function parseStaff(body: unknown) {
  if (!body || typeof body !== "object") return null;
  const value = body as Record<string, unknown>;
  const fullName = typeof value.fullName === "string" ? value.fullName.trim() : "";
  const position = typeof value.position === "string" ? value.position.trim() : "";
  const mobile = typeof value.mobile === "string" ? value.mobile.trim() : "";
  const email = typeof value.email === "string" ? value.email.trim() : "";
  const notes = typeof value.notes === "string" ? value.notes.trim() : "";
  if (fullName.length < 2 || fullName.length > 160) return null;
  if (position.length > 120 || mobile.length > 32 || email.length > 254 || notes.length > 1000) return null;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return { fullName, position: position || null, mobile: mobile || null, email: email || null, notes: notes || null };
}

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای مشاهده کارکنان وارد پنل شوید." }, 401);
  const query = request.nextUrl.searchParams.get("q")?.trim().slice(0, 120) || null;
  const includeInactive = request.nextUrl.searchParams.get("includeInactive") === "1";
  try {
    const sql = getDatabase();
    const [staff, summary] = await Promise.all([
      sql`SELECT id, full_name AS "fullName", position, mobile, email, notes,
          is_active AS "isActive", created_at AS "createdAt", updated_at AS "updatedAt"
        FROM print_staff
        WHERE (${includeInactive}::boolean OR is_active = TRUE)
          AND (${query}::text IS NULL OR full_name ILIKE '%' || ${query} || '%'
            OR COALESCE(position, '') ILIKE '%' || ${query} || '%'
            OR COALESCE(mobile, '') ILIKE '%' || ${query} || '%')
        ORDER BY is_active DESC, full_name LIMIT 200`,
      sql`SELECT COUNT(*)::integer AS total, COUNT(*) FILTER (WHERE is_active)::integer AS active
        FROM print_staff`,
    ]);
    return json({ staff, total: Number(summary[0]?.total ?? 0), activeCount: Number(summary[0]?.active ?? 0) });
  } catch {
    return json({ error: "دریافت فهرست کارکنان با خطا روبه‌رو شد." }, 503);
  }
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای ثبت کارمند وارد پنل شوید." }, 401);
  if (!isSameOriginRequest(request)) return json({ error: "درخواست معتبر نیست." }, 403);
  let body: unknown;
  try { body = await request.json(); } catch { return json({ error: "درخواست معتبر نیست." }, 400); }
  const staff = parseStaff(body);
  if (!staff) return json({ error: "نام یا اطلاعات کارمند معتبر نیست." }, 422);
  try {
    const sql = getDatabase();
    const rows = await sql`INSERT INTO print_staff (full_name, position, mobile, email, notes)
      VALUES (${staff.fullName}, ${staff.position}, ${staff.mobile}, ${staff.email}, ${staff.notes})
      RETURNING id, full_name AS "fullName", position, mobile, email, notes, is_active AS "isActive"`;
    await writeAdminAudit("print_staff.created", "print_staff", String(rows[0].id));
    return json({ staff: rows[0] }, 201);
  } catch {
    return json({ error: "ثبت اطلاعات کارمند انجام نشد." }, 503);
  }
}

export async function PATCH(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای ویرایش کارکنان وارد پنل شوید." }, 401);
  if (!isSameOriginRequest(request)) return json({ error: "درخواست معتبر نیست." }, 403);
  let body: unknown;
  try { body = await request.json(); } catch { return json({ error: "درخواست معتبر نیست." }, 400); }
  if (!body || typeof body !== "object") return json({ error: "اطلاعات کارمند معتبر نیست." }, 422);
  const value = body as Record<string, unknown>;
  if (typeof value.id !== "string" || !value.id || typeof value.isActive !== "boolean") return json({ error: "شناسه یا وضعیت کارمند معتبر نیست." }, 422);
  const staff = parseStaff(value);
  if (!staff) return json({ error: "نام یا اطلاعات کارمند معتبر نیست." }, 422);
  try {
    const sql = getDatabase();
    const rows = await sql`UPDATE print_staff SET full_name = ${staff.fullName}, position = ${staff.position},
        mobile = ${staff.mobile}, email = ${staff.email}, notes = ${staff.notes}, is_active = ${value.isActive}, updated_at = NOW()
      WHERE id = ${value.id}
      RETURNING id, full_name AS "fullName", position, mobile, email, notes, is_active AS "isActive"`;
    if (!rows.length) return json({ error: "کارمند پیدا نشد." }, 404);
    await writeAdminAudit("print_staff.updated", "print_staff", value.id, { isActive: value.isActive });
    return json({ staff: rows[0] });
  } catch {
    return json({ error: "ذخیره تغییرات کارمند انجام نشد." }, 503);
  }
}
