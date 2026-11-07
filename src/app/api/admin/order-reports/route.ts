import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/server/database";
import { isAdminRequest } from "@/lib/server/admin-auth";

const statuses = ["new", "reviewing", "in_progress", "ready", "delivered", "on_hold", "needs_revision", "cancelled"] as const;
const statusLabels: Record<(typeof statuses)[number], string> = {
  new: "جدید", reviewing: "در حال بررسی", in_progress: "در حال اجرا", ready: "آماده تحویل",
  delivered: "تحویل‌شده", on_hold: "متوقف", needs_revision: "نیازمند اصلاح", cancelled: "لغوشده",
};

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function parseDate(value: string | null) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? value : null;
}

function csvCell(value: unknown) {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[\s]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای مشاهدهٔ گزارش سفارش‌ها وارد پنل شوید." }, 401);
  const params = request.nextUrl.searchParams;
  const from = parseDate(params.get("from"));
  const to = parseDate(params.get("to"));
  if (!from || !to) return json({ error: "تاریخ شروع و پایان گزارش را انتخاب کنید." }, 400);
  if (from > to) return json({ error: "تاریخ شروع باید پیش از تاریخ پایان باشد." }, 400);
  if (new Date(`${to}T00:00:00Z`).getTime() - new Date(`${from}T00:00:00Z`).getTime() > 365 * 86400000) {
    return json({ error: "بازهٔ گزارش حداکثر یک سال است." }, 400);
  }

  try {
    const sql = getDatabase();
    if (params.get("format") === "csv") {
      const rows = await sql`WITH order_payments AS (
          SELECT order_id, SUM(amount)::bigint AS paid FROM payments WHERE status = 'succeeded' GROUP BY order_id
        )
        SELECT o.order_number AS "orderNumber", o.created_at AS "createdAt", c.full_name AS "customerName",
          o.service_title AS "serviceTitle", COALESCE(s.full_name, 'تخصیص‌نیافته') AS "staffName",
          o.status, (o.unit_price - o.discount)::bigint AS total,
          COALESCE(p.paid, 0)::bigint AS paid,
          CASE WHEN o.status = 'cancelled' THEN 0 ELSE GREATEST(o.unit_price - o.discount - COALESCE(p.paid, 0), 0) END::bigint AS balance,
          o.expected_at AS "expectedAt"
        FROM orders o JOIN customers c ON c.id = o.customer_id
        LEFT JOIN staff s ON s.id = o.assigned_staff_id
        LEFT JOIN order_payments p ON p.order_id = o.id
        WHERE (o.created_at AT TIME ZONE 'Asia/Tehran')::date BETWEEN ${from}::date AND ${to}::date
        ORDER BY o.created_at DESC LIMIT 10001`;
      const truncated = rows.length > 10000;
      const header = ["شماره سفارش", "تاریخ ثبت", "مشتری", "خدمت", "مسئول اجرا", "وضعیت", "مبلغ سفارش (تومان)", "دریافتی تا امروز (تومان)", "مانده تا امروز (تومان)", "موعد تحویل"];
      const content = [header, ...rows.slice(0, 10000).map((row) => [row.orderNumber, row.createdAt, row.customerName, row.serviceTitle, row.staffName, statusLabels[row.status as (typeof statuses)[number]] ?? row.status, row.total, row.paid, row.balance, row.expectedAt])]
        .map((line) => line.map(csvCell).join(",")).join("\r\n");
      return new NextResponse(`\uFEFF${content}`, { headers: {
        "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=orders.csv",
        "Cache-Control": "no-store", "X-Export-Truncated": String(truncated),
      } });
    }

    const [summaryRows, statusRows, staffRows, dailyOrders, dailyPayments, receiptRows] = await Promise.all([
      sql`WITH order_payments AS (
          SELECT order_id, SUM(amount)::bigint AS paid FROM payments WHERE status = 'succeeded' GROUP BY order_id
        ), order_data AS (
          SELECT o.*, COALESCE(p.paid, 0)::bigint AS paid
          FROM orders o LEFT JOIN order_payments p ON p.order_id = o.id
          WHERE (o.created_at AT TIME ZONE 'Asia/Tehran')::date BETWEEN ${from}::date AND ${to}::date
        )
        SELECT COUNT(*)::integer AS total,
          COUNT(*) FILTER (WHERE status NOT IN ('delivered', 'cancelled'))::integer AS open,
          COUNT(*) FILTER (WHERE status NOT IN ('delivered', 'cancelled') AND expected_at < NOW())::integer AS overdue,
          COALESCE(SUM(unit_price - discount) FILTER (WHERE status <> 'cancelled'), 0)::bigint AS "orderValue",
          COALESCE(SUM(paid), 0)::bigint AS "paidToDate",
          COALESCE(SUM(GREATEST(unit_price - discount - paid, 0)) FILTER (WHERE status <> 'cancelled'), 0)::bigint AS balance
        FROM order_data`,
      sql`SELECT o.status, COUNT(*)::integer AS count,
          COALESCE(SUM(o.unit_price - o.discount) FILTER (WHERE o.status <> 'cancelled'), 0)::bigint AS "orderValue"
        FROM orders o
        WHERE (o.created_at AT TIME ZONE 'Asia/Tehran')::date BETWEEN ${from}::date AND ${to}::date
        GROUP BY o.status ORDER BY o.status`,
      sql`SELECT COALESCE(s.full_name, 'تخصیص‌نیافته') AS "staffName", o.status, COUNT(*)::integer AS count,
          COUNT(*) FILTER (WHERE o.status NOT IN ('delivered', 'cancelled') AND o.expected_at < NOW())::integer AS overdue
        FROM orders o LEFT JOIN staff s ON s.id = o.assigned_staff_id
        WHERE (o.created_at AT TIME ZONE 'Asia/Tehran')::date BETWEEN ${from}::date AND ${to}::date
        GROUP BY s.full_name, o.status ORDER BY s.full_name NULLS LAST, o.status`,
      sql`SELECT (created_at AT TIME ZONE 'Asia/Tehran')::date::text AS day, COUNT(*)::integer AS count,
          COALESCE(SUM(unit_price - discount) FILTER (WHERE status <> 'cancelled'), 0)::bigint AS value
        FROM orders
        WHERE (created_at AT TIME ZONE 'Asia/Tehran')::date BETWEEN ${from}::date AND ${to}::date
        GROUP BY (created_at AT TIME ZONE 'Asia/Tehran')::date ORDER BY day`,
      sql`SELECT (p.received_at AT TIME ZONE 'Asia/Tehran')::date::text AS day, COALESCE(SUM(p.amount), 0)::bigint AS amount
        FROM payments p
        WHERE p.status = 'succeeded'
          AND (p.received_at AT TIME ZONE 'Asia/Tehran')::date BETWEEN ${from}::date AND ${to}::date
        GROUP BY (p.received_at AT TIME ZONE 'Asia/Tehran')::date ORDER BY day`,
      sql`SELECT COALESCE(SUM(amount), 0)::bigint AS total FROM payments
        WHERE status = 'succeeded'
          AND (received_at AT TIME ZONE 'Asia/Tehran')::date BETWEEN ${from}::date AND ${to}::date`,
    ]);
    const summary = summaryRows[0] ?? {};
    return json({
      from, to,
      summary: {
        total: Number(summary.total ?? 0), open: Number(summary.open ?? 0), overdue: Number(summary.overdue ?? 0),
        orderValue: Number(summary.orderValue ?? 0), paidToDate: Number(summary.paidToDate ?? 0),
        balance: Number(summary.balance ?? 0), receiptsInPeriod: Number(receiptRows[0]?.total ?? 0),
      },
      byStatus: statusRows.map((row) => ({ status: row.status, count: Number(row.count), orderValue: Number(row.orderValue) })),
      byStaff: staffRows.map((row) => ({ staffName: row.staffName, status: row.status, count: Number(row.count), overdue: Number(row.overdue) })),
      dailyOrders: dailyOrders.map((row) => ({ day: row.day, count: Number(row.count), value: Number(row.value) })),
      dailyPayments: dailyPayments.map((row) => ({ day: row.day, amount: Number(row.amount) })),
    });
  } catch {
    return json({ error: "گزارش سفارش‌ها آماده نشد. اتصال پایگاه داده و مهاجرت‌های سفارش و پرداخت را بررسی کنید." }, 503);
  }
}
