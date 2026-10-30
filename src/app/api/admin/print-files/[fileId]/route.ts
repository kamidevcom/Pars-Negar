import { get } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/server/database";
import { isAdminRequest } from "@/lib/server/admin-auth";

export async function GET(request: NextRequest, context: { params: Promise<{ fileId: string }> }) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "برای دریافت فایل وارد پنل شوید." }, { status: 401 });
  const { fileId } = await context.params;
  try {
    const sql = getDatabase();
    const rows = await sql`SELECT original_name AS "originalName", blob_pathname AS pathname, content_type AS "contentType"
      FROM print_order_files WHERE id = ${fileId}`;
    if (!rows.length) return NextResponse.json({ error: "فایل پیدا نشد." }, { status: 404 });
    const file = await get(String(rows[0].pathname), { access: "private" });
    if (!file || file.statusCode !== 200) return NextResponse.json({ error: "فایل در فضای ذخیره‌سازی پیدا نشد." }, { status: 404 });
    const filename = encodeURIComponent(String(rows[0].originalName));
    return new Response(file.stream, { headers: {
      "Content-Type": String(rows[0].contentType || "application/octet-stream"),
      "Content-Disposition": `attachment; filename*=UTF-8''${filename}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    } });
  } catch {
    return NextResponse.json({ error: "دریافت فایل انجام نشد." }, { status: 503 });
  }
}
