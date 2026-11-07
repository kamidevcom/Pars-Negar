import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/server/database";
import { writeAdminAudit } from "@/lib/server/admin-audit";
import { isAdminRequest, isSameOriginRequest } from "@/lib/server/admin-auth";

const statuses = ["new", "reviewing", "in_progress", "ready", "delivered", "on_hold", "needs_revision", "cancelled"] as const;
type OrderStatus = (typeof statuses)[number];
const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
  new: ["reviewing", "cancelled"],
  reviewing: ["in_progress", "on_hold", "cancelled"],
  in_progress: ["ready", "on_hold", "needs_revision", "cancelled"],
  ready: ["delivered", "needs_revision", "on_hold"],
  delivered: [],
  on_hold: ["reviewing", "in_progress", "cancelled"],
  needs_revision: ["in_progress", "on_hold", "cancelled"],
  cancelled: [],
};
const statusLabels: Record<OrderStatus, string> = {
  new: "جدید", reviewing: "در حال بررسی", in_progress: "در حال اجرا", ready: "آماده تحویل",
  delivered: "تحویل‌شده", on_hold: "متوقف", needs_revision: "نیازمند اصلاح", cancelled: "لغوشده",
};

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای مشاهده سفارش‌ها وارد پنل شوید." }, 401);
  const query = request.nextUrl.searchParams.get("q")?.trim().slice(0, 120) || null;
  const status = request.nextUrl.searchParams.get("status");
  const safeStatus = status && statuses.includes(status as OrderStatus) ? status : null;
  try {
    const sql = getDatabase();
    const [orders, customers, services, counts, staff] = await Promise.all([
      sql`SELECT o.id, o.order_number AS "orderNumber", o.customer_id AS "customerId",
          o.assigned_staff_id AS "assignedStaffId", st.full_name AS "assignedStaffName",
          c.full_name AS "customerName", c.mobile, o.service_slug AS "serviceSlug",
          o.service_title AS "serviceTitle", o.price_type AS "priceType", o.unit_price AS "unitPrice",
          o.discount, o.status, o.priority, o.description, o.internal_note AS "internalNote",
          o.expected_at AS "expectedAt", o.created_at AS "createdAt",
          COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.order_id = o.id AND p.status = 'succeeded'), 0)::bigint AS "paidAmount",
          (o.unit_price - o.discount - COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.order_id = o.id AND p.status = 'succeeded'), 0))::bigint AS balance,
          o.payment_status AS "paymentStatus", o.source,
          (SELECT COALESCE(json_agg(json_build_object('id', p.id, 'amount', p.amount, 'method', p.method, 'note', p.note, 'receivedAt', p.received_at, 'provider', p.provider, 'refId', p.ref_id) ORDER BY p.received_at DESC), '[]'::json)
           FROM payments p WHERE p.order_id = o.id) AS payments,
          (SELECT COALESCE(json_agg(json_build_object('fromStatus', h.from_status, 'toStatus', h.to_status, 'note', h.note, 'createdAt', h.created_at) ORDER BY h.created_at DESC), '[]'::json)
           FROM order_status_history h WHERE h.order_id = o.id) AS history
        FROM orders o JOIN customers c ON c.id = o.customer_id
        LEFT JOIN staff st ON st.id = o.assigned_staff_id
        WHERE (${safeStatus}::text IS NULL OR o.status = ${safeStatus})
          AND (${query}::text IS NULL OR c.full_name ILIKE '%' || ${query} || '%'
            OR c.mobile ILIKE '%' || ${query} || '%' OR o.service_title ILIKE '%' || ${query} || '%'
            OR o.order_number::text = ${query})
        ORDER BY o.created_at DESC LIMIT 100`,
      sql`SELECT id, full_name AS "fullName", mobile FROM customers WHERE is_active = TRUE ORDER BY full_name LIMIT 500`,
      sql`SELECT slug, COALESCE(content->>'title', slug) AS title, price_type AS "priceType",
          price_amount AS "priceAmount" FROM service_catalog WHERE is_active = TRUE ORDER BY category_slug, sort_order, slug`,
      sql`SELECT status, COUNT(*)::integer AS count FROM orders GROUP BY status`,
      sql`SELECT id, full_name AS "fullName", position, is_active AS "isActive" FROM staff ORDER BY is_active DESC, full_name LIMIT 200`,
    ]);
    return json({ orders, customers, services, counts, staff, statusLabels });
  } catch {
    return json({ error: "دریافت سفارش‌ها با خطا روبه‌رو شد." }, 503);
  }
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای ثبت سفارش وارد پنل شوید." }, 401);
  if (!isSameOriginRequest(request)) return json({ error: "درخواست معتبر نیست." }, 403);
  let body: unknown;
  try { body = await request.json(); } catch { return json({ error: "درخواست معتبر نیست." }, 400); }
  if (!body || typeof body !== "object") return json({ error: "اطلاعات سفارش معتبر نیست." }, 422);
  const value = body as Record<string, unknown>;
  const customerId = typeof value.customerId === "string" ? value.customerId : "";
  const serviceSlug = typeof value.serviceSlug === "string" ? value.serviceSlug : "";
  if (value.assignedStaffId != null && typeof value.assignedStaffId !== "string") return json({ error: "مسئول سفارش معتبر نیست." }, 422);
  const assignedStaffId = typeof value.assignedStaffId === "string" && value.assignedStaffId ? value.assignedStaffId : null;
  const unitPrice = Number(value.unitPrice);
  const discount = Number(value.discount ?? 0);
  const description = typeof value.description === "string" ? value.description.trim() : "";
  const internalNote = typeof value.internalNote === "string" ? value.internalNote.trim() : "";
  const priority = value.priority === "urgent" || value.priority === "very_urgent" ? value.priority : "normal";
  const expectedAt = typeof value.expectedAt === "string" && value.expectedAt ? new Date(value.expectedAt) : null;
  if (!customerId || !serviceSlug || !Number.isSafeInteger(unitPrice) || unitPrice < 0 || !Number.isSafeInteger(discount) || discount < 0 || discount > unitPrice) {
    return json({ error: "مشتری، خدمت و مبلغ سفارش را بررسی کنید." }, 422);
  }
  if (description.length > 2000 || internalNote.length > 2000 || (expectedAt && Number.isNaN(expectedAt.getTime()))) return json({ error: "شرح، یادداشت داخلی یا موعد تحویل معتبر نیست." }, 422);

  try {
    const sql = getDatabase();
    const rows = await sql`WITH customer AS MATERIALIZED (
        SELECT id FROM customers WHERE id = ${customerId} AND is_active = TRUE
      ), service AS MATERIALIZED (
        SELECT slug, COALESCE(content->>'title', slug) AS title, price_type
        FROM service_catalog WHERE slug = ${serviceSlug} AND is_active = TRUE
      ), selected_staff AS MATERIALIZED (
        SELECT id FROM staff WHERE id = ${assignedStaffId} AND is_active = TRUE
      ), created AS (
        INSERT INTO orders (customer_id, service_slug, service_title, price_type, unit_price, discount, priority, description, internal_note, expected_at, assigned_staff_id)
        SELECT customer.id, service.slug, service.title, service.price_type, ${unitPrice}, ${discount}, ${priority}, ${description || null}, ${internalNote || null}, ${expectedAt?.toISOString() ?? null}::timestamptz, staff.id
        FROM customer CROSS JOIN service LEFT JOIN selected_staff ON TRUE
        WHERE (${assignedStaffId}::text IS NULL OR selected_staff.id IS NOT NULL)
        RETURNING id, order_number, status
      ), history AS (
        INSERT INTO order_status_history (order_id, to_status)
        SELECT id, status FROM created RETURNING order_id
      ) SELECT created.id, created.order_number AS "orderNumber" FROM created JOIN history ON history.order_id = created.id`;
    if (!rows.length) return json({ error: "مشتری یا خدمت فعال پیدا نشد." }, 422);
    await writeAdminAudit("order.created", "order", String(rows[0].id), { orderNumber: rows[0].orderNumber });
    return json({ order: rows[0] }, 201);
  } catch {
    return json({ error: "ثبت سفارش انجام نشد." }, 503);
  }
}

export async function PATCH(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای تغییر سفارش وارد پنل شوید." }, 401);
  if (!isSameOriginRequest(request)) return json({ error: "درخواست معتبر نیست." }, 403);
  let body: unknown;
  try { body = await request.json(); } catch { return json({ error: "درخواست معتبر نیست." }, 400); }
  if (!body || typeof body !== "object") return json({ error: "اطلاعات وضعیت معتبر نیست." }, 422);
  const value = body as Record<string, unknown>;
  if (value.action === "update") {
    const id = typeof value.id === "string" ? value.id : "";
    const unitPrice = Number(value.unitPrice);
    const discount = Number(value.discount ?? 0);
    const description = typeof value.description === "string" ? value.description.trim() : "";
    const internalNote = typeof value.internalNote === "string" ? value.internalNote.trim() : "";
    if (value.assignedStaffId != null && typeof value.assignedStaffId !== "string") return json({ error: "مسئول سفارش معتبر نیست." }, 422);
    const assignedStaffId = typeof value.assignedStaffId === "string" && value.assignedStaffId ? value.assignedStaffId : null;
    const priority = value.priority === "urgent" || value.priority === "very_urgent" ? value.priority : value.priority === "normal" ? "normal" : null;
    const expectedAt = typeof value.expectedAt === "string" && value.expectedAt ? new Date(value.expectedAt) : null;
    if (!id || !Number.isSafeInteger(unitPrice) || unitPrice < 0 || !Number.isSafeInteger(discount) || discount < 0 || discount > unitPrice || !priority) {
      return json({ error: "شناسه، اولویت و مبالغ سفارش را بررسی کنید." }, 422);
    }
    if (description.length > 2000 || internalNote.length > 2000 || (expectedAt && Number.isNaN(expectedAt.getTime()))) return json({ error: "شرح، یادداشت داخلی یا موعد تحویل معتبر نیست." }, 422);
    try {
      const sql = getDatabase();
      const rows = await sql`UPDATE orders SET unit_price = ${unitPrice}, discount = ${discount}, priority = ${priority},
          description = ${description || null}, internal_note = ${internalNote || null}, expected_at = ${expectedAt?.toISOString() ?? null}::timestamptz, updated_at = NOW()
          , assigned_staff_id = ${assignedStaffId}
        WHERE id = ${id} AND status NOT IN ('delivered', 'cancelled')
          AND (${unitPrice} - ${discount}) >= COALESCE((SELECT SUM(amount) FROM payments WHERE order_id = ${id} AND status = 'succeeded'), 0)
          AND (${assignedStaffId}::text IS NULL OR EXISTS (SELECT 1 FROM staff st WHERE st.id = ${assignedStaffId}
            AND (st.is_active = TRUE OR st.id = (SELECT existing.assigned_staff_id FROM orders existing WHERE existing.id = ${id}))))
        RETURNING id`;
      if (!rows.length) return json({ error: "سفارش پیدا نشد یا ویرایش آن به‌دلیل وضعیت نهایی ممکن نیست." }, 409);
      await writeAdminAudit("order.updated", "order", id, { unitPrice, discount, priority, assignedStaffId });
      return json({ ok: true });
    } catch {
      return json({ error: "ویرایش سفارش انجام نشد." }, 503);
    }
  }
  const id = typeof value.id === "string" ? value.id : "";
  const fromStatus = value.fromStatus;
  const toStatus = value.toStatus;
  const note = typeof value.note === "string" ? value.note.trim() : "";
  if (!id || typeof fromStatus !== "string" || !statuses.includes(fromStatus as OrderStatus) || typeof toStatus !== "string" || !statuses.includes(toStatus as OrderStatus) || note.length > 1000) {
    return json({ error: "شناسه یا وضعیت سفارش معتبر نیست." }, 422);
  }
  if (!allowedTransitions[fromStatus as OrderStatus].includes(toStatus as OrderStatus)) return json({ error: "این تغییر وضعیت مجاز نیست." }, 422);

  try {
    const sql = getDatabase();
    const rows = await sql`WITH updated AS (
        UPDATE orders SET status = ${toStatus}, updated_at = NOW()
        WHERE id = ${id} AND status = ${fromStatus}
        RETURNING id, status
      ), history AS (
        INSERT INTO order_status_history (order_id, from_status, to_status, note)
        SELECT id, ${fromStatus}, status, ${note || null} FROM updated
        RETURNING order_id
      ) SELECT updated.id FROM updated JOIN history ON history.order_id = updated.id`;
    if (!rows.length) return json({ error: "سفارش پیدا نشد یا وضعیت آن تغییر کرده است؛ فهرست را تازه کنید." }, 409);
    await writeAdminAudit("order.status_updated", "order", id, { fromStatus, toStatus });
    return json({ ok: true, status: toStatus, statusLabel: statusLabels[toStatus as OrderStatus] });
  } catch {
    return json({ error: "تغییر وضعیت سفارش انجام نشد." }, 503);
  }
}
