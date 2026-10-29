import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/server/database";
import { isAdminRequest } from "@/lib/server/admin-auth";

const statuses = ["new", "in_progress", "completed", "cancelled"] as const;
const statusLabels: Record<(typeof statuses)[number], string> = { new: "جدید", in_progress: "در حال پیگیری", completed: "انجام‌شده", cancelled: "لغوشده" };
const contactLabels: Record<string, string> = { phone: "تماس تلفنی", message: "پیام‌رسان", email: "ایمیل" };
function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
function parseDate(value: string | null) {
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) return undefined;
  return value;
}
function csvCell(value: unknown) {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[\s]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای مشاهده گزارش وارد پنل شوید." }, 401);
  if (!process.env.DATABASE_URL) return json({ error: "DATABASE_URL را در محیط سرور تنظیم کنید." }, 503);
  const params = request.nextUrl.searchParams;
  const from = parseDate(params.get("from"));
  const to = parseDate(params.get("to"));
  const statusValue = params.get("status");
  const kindValue = params.get("kind");
  if (from === undefined || to === undefined) return json({ error: "بازهٔ تاریخ معتبر نیست." }, 400);
  if (from && to && from > to) return json({ error: "تاریخ شروع باید پیش از تاریخ پایان باشد." }, 400);
  if (from && to && new Date(`${to}T00:00:00Z`).getTime() - new Date(`${from}T00:00:00Z`).getTime() > 366 * 86400000) return json({ error: "بازهٔ گزارش حداکثر یک سال است." }, 400);
  if (statusValue && !statuses.includes(statusValue as (typeof statuses)[number])) return json({ error: "وضعیت انتخاب‌شده معتبر نیست." }, 400);
  if (kindValue && kindValue !== "inquiry" && kindValue !== "consultation") return json({ error: "نوع درخواست معتبر نیست." }, 400);
  const status = statusValue || null;
  const kind = kindValue || null;
  try {
    const sql = getDatabase();
    if (params.get("format") === "csv") {
      const rows = await sql`SELECT reference_id, kind, requester_name, contact_value, preferred_contact, status, created_at
        FROM form_submissions
        WHERE (${from}::date IS NULL OR created_at AT TIME ZONE 'Asia/Tehran' >= ${from}::date)
          AND (${to}::date IS NULL OR created_at AT TIME ZONE 'Asia/Tehran' < (${to}::date + INTERVAL '1 day'))
          AND (${status}::text IS NULL OR status = ${status})
          AND (${kind}::text IS NULL OR kind = ${kind})
        ORDER BY created_at DESC LIMIT 10001` as unknown as { reference_id: string; kind: string; requester_name: string; contact_value: string; preferred_contact: string; status: string; created_at: string }[];
      const truncated = rows.length > 10000;
      const header = ["کد پیگیری", "نوع", "نام", "راه تماس", "روش ارتباط", "وضعیت", "زمان ثبت"];
      const content = [header, ...rows.slice(0, 10000).map((row) => [row.reference_id, row.kind === "inquiry" ? "درخواست پروژه" : "مشاوره", row.requester_name, row.contact_value, contactLabels[row.preferred_contact] ?? row.preferred_contact, statusLabels[row.status as (typeof statuses)[number]] ?? row.status, row.created_at])]
        .map((line) => line.map(csvCell).join(",")).join("\r\n");
      return new NextResponse(`\uFEFF${content}`, { status: 200, headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=pars-negar-submissions.csv", "Cache-Control": "no-store", "X-Export-Truncated": String(truncated) } });
    }

    const [totalRows, statusRows, kindRows, dailyRows] = await Promise.all([
      sql`SELECT COUNT(*)::integer AS count FROM form_submissions
        WHERE (${from}::date IS NULL OR created_at AT TIME ZONE 'Asia/Tehran' >= ${from}::date)
          AND (${to}::date IS NULL OR created_at AT TIME ZONE 'Asia/Tehran' < (${to}::date + INTERVAL '1 day'))
          AND (${status}::text IS NULL OR status = ${status}) AND (${kind}::text IS NULL OR kind = ${kind})`,
      sql`SELECT status, COUNT(*)::integer AS count FROM form_submissions
        WHERE (${from}::date IS NULL OR created_at AT TIME ZONE 'Asia/Tehran' >= ${from}::date)
          AND (${to}::date IS NULL OR created_at AT TIME ZONE 'Asia/Tehran' < (${to}::date + INTERVAL '1 day'))
          AND (${status}::text IS NULL OR status = ${status}) AND (${kind}::text IS NULL OR kind = ${kind}) GROUP BY status ORDER BY status`,
      sql`SELECT kind, COUNT(*)::integer AS count FROM form_submissions
        WHERE (${from}::date IS NULL OR created_at AT TIME ZONE 'Asia/Tehran' >= ${from}::date)
          AND (${to}::date IS NULL OR created_at AT TIME ZONE 'Asia/Tehran' < (${to}::date + INTERVAL '1 day'))
          AND (${status}::text IS NULL OR status = ${status}) AND (${kind}::text IS NULL OR kind = ${kind}) GROUP BY kind ORDER BY kind`,
      sql`SELECT (created_at AT TIME ZONE 'Asia/Tehran')::date::text AS day, COUNT(*)::integer AS count FROM form_submissions
        WHERE (${from}::date IS NULL OR created_at AT TIME ZONE 'Asia/Tehran' >= ${from}::date)
          AND (${to}::date IS NULL OR created_at AT TIME ZONE 'Asia/Tehran' < (${to}::date + INTERVAL '1 day'))
          AND (${status}::text IS NULL OR status = ${status}) AND (${kind}::text IS NULL OR kind = ${kind})
        GROUP BY (created_at AT TIME ZONE 'Asia/Tehran')::date ORDER BY day DESC LIMIT 366`,
    ]);
    return json({
      total: Number(totalRows[0]?.count ?? 0), from, to, status, kind,
      byStatus: statusRows.map((row) => ({ status: row.status, count: Number(row.count) })),
      byKind: kindRows.map((row) => ({ kind: row.kind, count: Number(row.count) })),
      byDay: dailyRows.map((row) => ({ day: row.day, count: Number(row.count) })),
    });
  } catch {
    return json({ error: "گزارش آماده نشد. مهاجرت 0002 و اتصال پایگاه داده را بررسی کنید." }, 503);
  }
}
