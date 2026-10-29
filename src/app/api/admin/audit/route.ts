import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/server/database";
import { isAdminRequest } from "@/lib/server/admin-auth";

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "برای مشاهده رخدادها وارد پنل شوید." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  const rawLimit = Number(request.nextUrl.searchParams.get("limit") ?? 100);
  const limit = Number.isInteger(rawLimit) ? Math.min(Math.max(rawLimit, 1), 200) : 100;
  const rawOffset = Number(request.nextUrl.searchParams.get("offset") ?? 0);
  const offset = Number.isInteger(rawOffset) ? Math.min(Math.max(rawOffset, 0), 10000) : 0;
  try {
    const sql = getDatabase();
    const [rows, total] = await Promise.all([
      sql`SELECT id, actor, action, entity_type, entity_id, metadata, created_at
        FROM admin_audit_log ORDER BY created_at DESC, id DESC LIMIT ${limit} OFFSET ${offset}`,
      sql`SELECT COUNT(*)::integer AS count FROM admin_audit_log`,
    ]);
    return NextResponse.json({ events: rows, total: Number(total[0]?.count ?? 0), limit, offset }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "رخدادها در دسترس نیستند. مهاجرت 0005 را روی پایگاه داده اجرا کنید." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
