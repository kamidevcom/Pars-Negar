import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/server/database";
import { isAdminConfigured, isAdminRequest } from "@/lib/server/admin-auth";

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای مشاهده داشبورد وارد پنل شوید." }, 401);
  if (!process.env.DATABASE_URL) return json({ error: "DATABASE_URL تنظیم نشده است." }, 503);

  try {
    const sql = getDatabase();
    const [submissions, customers, orders, services, staff] = await Promise.all([
      sql`SELECT COUNT(*)::integer AS total, COUNT(*) FILTER (WHERE status = 'new')::integer AS fresh
        FROM form_submissions`,
      sql`SELECT COUNT(*)::integer AS total FROM print_customers WHERE is_active = TRUE`,
      sql`SELECT COUNT(*)::integer AS open,
          COUNT(*) FILTER (WHERE expected_at < NOW() AND expected_at IS NOT NULL)::integer AS overdue,
          COUNT(*) FILTER (WHERE status = 'ready')::integer AS ready
        FROM print_orders WHERE status NOT IN ('delivered', 'cancelled')`,
      sql`SELECT COUNT(*)::integer AS total FROM service_catalog WHERE is_active = TRUE`,
      sql`SELECT COUNT(*)::integer AS total FROM print_staff WHERE is_active = TRUE`,
    ]);

    return json({
      stats: {
        newSubmissions: Number(submissions[0]?.fresh ?? 0),
        allSubmissions: Number(submissions[0]?.total ?? 0),
        activeCustomers: Number(customers[0]?.total ?? 0),
        openOrders: Number(orders[0]?.open ?? 0),
        overdueOrders: Number(orders[0]?.overdue ?? 0),
        readyOrders: Number(orders[0]?.ready ?? 0),
        activeServices: Number(services[0]?.total ?? 0),
        activeStaff: Number(staff[0]?.total ?? 0),
      },
      system: {
        database: "ok",
        adminPassword: isAdminConfigured(),
        fileStorage: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      },
      checkedAt: new Date().toISOString(),
    });
  } catch {
    return json({ error: "خواندن وضعیت داشبورد از پایگاه داده انجام نشد." }, 503);
  }
}
