import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/server/database";
import { writeAdminAudit } from "@/lib/server/admin-audit";
import { isAdminRequest, isSameOriginRequest } from "@/lib/server/admin-auth";

const methods = ["cash", "card", "transfer", "other"] as const;
type PaymentMethod = (typeof methods)[number];

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای ثبت پرداخت وارد پنل شوید." }, 401);
  if (!isSameOriginRequest(request)) return json({ error: "درخواست معتبر نیست." }, 403);
  let body: unknown;
  try { body = await request.json(); } catch { return json({ error: "درخواست معتبر نیست." }, 400); }
  if (!body || typeof body !== "object") return json({ error: "اطلاعات پرداخت معتبر نیست." }, 422);

  const value = body as Record<string, unknown>;
  const orderId = typeof value.orderId === "string" ? value.orderId : "";
  const amount = Number(value.amount);
  const method = typeof value.method === "string" && methods.includes(value.method as PaymentMethod) ? value.method : null;
  const note = typeof value.note === "string" ? value.note.trim() : "";
  if (!orderId || !Number.isSafeInteger(amount) || amount <= 0 || !method || note.length > 500) {
    return json({ error: "شناسه سفارش، مبلغ، روش پرداخت یا یادداشت را بررسی کنید." }, 422);
  }

  try {
    const sql = getDatabase();
    const [lockedOrders, payments] = await sql.transaction([
      sql`SELECT id, status FROM print_orders WHERE id = ${orderId} FOR UPDATE`,
      sql`INSERT INTO print_payments (order_id, amount, method, note)
        SELECT o.id, ${amount}, ${method}, ${note || null}
        FROM print_orders o
        WHERE o.id = ${orderId} AND o.status <> 'cancelled'
          AND ${amount} <= o.unit_price - o.discount - COALESCE((SELECT SUM(p.amount) FROM print_payments p WHERE p.order_id = o.id), 0)
        RETURNING id, amount, method, note, received_at AS "receivedAt"`,
    ]);
    if (!lockedOrders.length) return json({ error: "سفارش پیدا نشد." }, 404);
    if (String(lockedOrders[0].status) === "cancelled") return json({ error: "برای سفارش لغوشده نمی‌توان پرداخت ثبت کرد." }, 422);
    if (!payments.length) return json({ error: "مبلغ پرداخت از ماندهٔ سفارش بیشتر است." }, 422);
    await writeAdminAudit("print_payment.created", "print_order", orderId, { amount, method });
    return json({ payment: payments[0] }, 201);
  } catch (error) {
    return json({ error: "ثبت پرداخت انجام نشد." }, 503);
  }
}
