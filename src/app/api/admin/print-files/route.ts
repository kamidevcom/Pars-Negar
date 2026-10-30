import { del, head } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/server/database";
import { writeAdminAudit } from "@/lib/server/admin-audit";
import { isAdminRequest, isSameOriginRequest } from "@/lib/server/admin-auth";
import { MAX_PRINT_FILE_SIZE, PRINT_FILE_CONTENT_TYPES, PRINT_FILE_EXTENSIONS, printFileExtension, sanitizePrintFileName } from "@/lib/print-files";

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function parsePayload(raw: string | null | undefined) {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Record<string, unknown>;
    const orderId = typeof value.orderId === "string" ? value.orderId : "";
    const originalName = typeof value.originalName === "string" ? sanitizePrintFileName(value.originalName) : "";
    const extension = printFileExtension(originalName);
    if (!orderId || !originalName || !PRINT_FILE_EXTENSIONS.has(extension)) return null;
    return { orderId, originalName, extension };
  } catch { return null; }
}

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای مشاهده فایل‌ها وارد پنل شوید." }, 401);
  const orderId = request.nextUrl.searchParams.get("orderId")?.trim() ?? "";
  if (!orderId) return json({ error: "شناسه سفارش لازم است." }, 400);
  try {
    const sql = getDatabase();
    const files = await sql`SELECT id, original_name AS "originalName", content_type AS "contentType",
        size_bytes AS "sizeBytes", version, created_at AS "createdAt"
      FROM print_order_files WHERE order_id = ${orderId}
      ORDER BY lower(original_name), version DESC, created_at DESC`;
    return json({ files });
  } catch {
    return json({ error: "دریافت فایل‌های سفارش انجام نشد." }, 503);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await handleClientUpload(request, body);
    return json(result);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "بارگذاری فایل انجام نشد." }, 400);
  }
}

async function handleClientUpload(request: NextRequest, body: unknown) {
  const { handleUpload } = await import("@vercel/blob/client");
  return handleUpload({
    request,
    body: body as Parameters<typeof handleUpload>[0]["body"],
    onBeforeGenerateToken: async (pathname, clientPayload) => {
      if (!isAdminRequest(request) || !isSameOriginRequest(request)) throw new Error("برای بارگذاری فایل وارد پنل شوید.");
      const parsed = parsePayload(clientPayload);
      if (!parsed || !pathname.startsWith(`print-orders/${parsed.orderId}/`)) throw new Error("نام فایل یا سفارش معتبر نیست.");
      const sql = getDatabase();
      const orders = await sql`SELECT id FROM print_orders WHERE id = ${parsed.orderId}`;
      if (!orders.length) throw new Error("سفارش پیدا نشد.");
      return {
        allowedContentTypes: PRINT_FILE_CONTENT_TYPES,
        maximumSizeInBytes: MAX_PRINT_FILE_SIZE,
        addRandomSuffix: true,
        tokenPayload: JSON.stringify(parsed),
      };
    },
    onUploadCompleted: async ({ blob, tokenPayload }) => {
      const parsed = parsePayload(tokenPayload);
      const metadata = await head(blob.pathname);
      if (!parsed || !blob.pathname.startsWith(`print-orders/${parsed.orderId}/`) || metadata.size > MAX_PRINT_FILE_SIZE) {
        await del(blob.pathname);
        throw new Error("فایل بارگذاری‌شده با سفارش یا محدودیت حجم سازگار نیست.");
      }
      const sql = getDatabase();
      const [orders, inserted] = await sql.transaction([
        sql`SELECT id FROM print_orders WHERE id = ${parsed.orderId} FOR UPDATE`,
        sql`INSERT INTO print_order_files (order_id, original_name, blob_pathname, content_type, size_bytes, version)
          SELECT ${parsed.orderId}, ${parsed.originalName}, ${blob.pathname}, ${blob.contentType}, ${metadata.size},
            COALESCE(MAX(version), 0) + 1
          FROM print_order_files
          WHERE order_id = ${parsed.orderId} AND lower(original_name) = lower(${parsed.originalName})
          HAVING EXISTS (SELECT 1 FROM print_orders WHERE id = ${parsed.orderId})
          ON CONFLICT (blob_pathname) DO NOTHING
          RETURNING id, version`,
      ]);
      if (!orders.length || !inserted.length) return;
      await writeAdminAudit("print_order_file.created", "print_order", parsed.orderId, {
        fileId: inserted[0].id, originalName: parsed.originalName, version: inserted[0].version, sizeBytes: metadata.size,
      });
    },
  });
}
