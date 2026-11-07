import "server-only";
import { randomBytes } from "node:crypto";
import {
  buildCartQuote,
  summarizeCartTitle,
} from "@/lib/cart-pricing";
import { getServicesBySlugs } from "@/lib/data";
import { getDatabase } from "@/lib/server/database";
import { getPaymentProvider, getPaymentProviderId } from "@/lib/server/payments/provider";
import type { OrderPaymentStatus } from "@/lib/server/payments/types";
import { isValidEmail, isValidPhone, normalizePhoneInput } from "@/lib/validation";

export class CheckoutError extends Error {
  constructor(
    message: string,
    readonly status = 422,
  ) {
    super(message);
  }
}

export interface CheckoutCreateInput {
  fullName: string;
  mobile: string;
  email?: string;
  serviceSlug?: string;
  serviceTitle: string;
  amount: number;
  description?: string;
  callbackBaseUrl: string;
  metadata?: Record<string, unknown>;
}

export interface CheckoutFromServicesInput {
  fullName: string;
  mobile: string;
  email?: string;
  serviceSlugs: string[];
  description?: string;
  callbackBaseUrl: string;
}

function makeAuthority(provider: string) {
  const token = randomBytes(12).toString("hex");
  return provider === "mock" ? `MOCK_${token}` : `ZP_${token}`;
}

function appOrigin(callbackBaseUrl: string) {
  try {
    return new URL(callbackBaseUrl).origin;
  } catch {
    throw new CheckoutError("آدرس بازگشت پرداخت معتبر نیست.", 500);
  }
}

export async function createWebsiteCheckoutFromServices(input: CheckoutFromServicesInput) {
  const slugs = [...new Set(input.serviceSlugs.map((slug) => slug.trim()).filter(Boolean))].slice(0, 20);
  if (!slugs.length) {
    throw new CheckoutError("حداقل یک خدمت قابل پرداخت انتخاب کنید.");
  }

  const services = await getServicesBySlugs(slugs);
  if (!services.length) {
    throw new CheckoutError("خدمت انتخاب‌شده پیدا نشد.");
  }

  const quote = buildCartQuote(services);
  if (!quote.lines.length || quote.payableTotal < 1000) {
    throw new CheckoutError("برای پرداخت آنلاین باید حداقل یک خدمت با قیمت مشخص در سبد باشد.");
  }

  const lineSummary = quote.lines
    .map((line) => {
      const mark = line.discounted ? " (۵۰٪ تخفیف چاپ)" : "";
      return `• ${line.title}: ${line.payablePrice.toLocaleString("fa-IR")} تومان${mark}`;
    })
    .join("\n");
  const extra = input.description?.trim() || "";
  const description = [lineSummary, extra].filter(Boolean).join("\n\n").slice(0, 2000);

  return createWebsiteCheckout({
    fullName: input.fullName,
    mobile: input.mobile,
    email: input.email,
    serviceSlug: quote.lines[0].slug,
    serviceTitle: summarizeCartTitle(quote.lines).slice(0, 200),
    amount: quote.payableTotal,
    description,
    callbackBaseUrl: input.callbackBaseUrl,
    metadata: {
      serviceSlugs: quote.lines.map((line) => line.slug),
      lines: quote.lines,
      discountedDesignSlugs: quote.discountedDesignSlugs,
    },
  });
}

export async function createWebsiteCheckout(input: CheckoutCreateInput) {
  const fullName = input.fullName.trim();
  const mobile = normalizePhoneInput(input.mobile);
  const email = input.email?.trim() || "";
  const serviceTitle = input.serviceTitle.trim();
  const serviceSlug = (input.serviceSlug?.trim() || "custom-checkout").slice(0, 100);
  const description = input.description?.trim() || "";
  const amount = Number(input.amount);

  if (fullName.length < 2 || fullName.length > 160) {
    throw new CheckoutError("نام را درست وارد کنید.");
  }
  if (!isValidPhone(mobile)) {
    throw new CheckoutError("شماره موبایل معتبر نیست.");
  }
  if (email && !isValidEmail(email)) {
    throw new CheckoutError("ایمیل معتبر نیست.");
  }
  if (serviceTitle.length < 2 || serviceTitle.length > 200) {
    throw new CheckoutError("عنوان خدمت را وارد کنید.");
  }
  if (!Number.isSafeInteger(amount) || amount < 1000) {
    throw new CheckoutError("مبلغ باید حداقل ۱٬۰۰۰ تومان باشد.");
  }
  if (description.length > 2000) {
    throw new CheckoutError("توضیحات بیش از حد طولانی است.");
  }

  const provider = getPaymentProvider();
  const providerId = getPaymentProviderId();
  const authority = makeAuthority(providerId);
  const sql = getDatabase();

  const existing = await sql`
    SELECT id FROM customers
    WHERE mobile = ${mobile} AND is_active = TRUE
    ORDER BY created_at DESC
    LIMIT 1
  `;

  let customerId = existing[0]?.id as string | undefined;
  if (!customerId) {
    const createdCustomer = await sql`
      INSERT INTO customers (full_name, mobile, email, customer_type, notes)
      VALUES (
        ${fullName},
        ${mobile},
        ${email || null},
        'normal',
        ${"ساخته‌شده از خرید وب‌سایت"}
      )
      RETURNING id
    `;
    customerId = String(createdCustomer[0].id);
  } else if (email) {
    await sql`
      UPDATE customers
      SET email = COALESCE(email, ${email}),
          full_name = CASE WHEN length(btrim(full_name)) < 2 THEN ${fullName} ELSE full_name END,
          updated_at = NOW()
      WHERE id = ${customerId}
    `;
  }

  const orderRows = await sql`
    INSERT INTO orders (
      customer_id, service_slug, service_title, price_type, unit_price, discount,
      status, payment_status, source, priority, description
    )
    VALUES (
      ${customerId},
      ${serviceSlug},
      ${serviceTitle},
      'fixed',
      ${amount},
      0,
      'new',
      'pending',
      'website',
      'normal',
      ${description || null}
    )
    RETURNING id, order_number AS "orderNumber"
  `;
  const order = orderRows[0];
  const orderId = String(order.id);

  await sql`
    INSERT INTO order_status_history (order_id, from_status, to_status, note)
    VALUES (${orderId}, NULL, 'new', 'ثبت سفارش از خرید وب‌سایت')
  `;

  const intentMetadata = {
    fullName,
    mobile,
    serviceSlug,
    ...(input.metadata ?? {}),
  };

  const intentRows = await sql`
    INSERT INTO payment_intents (
      order_id, amount, provider, status, authority, description, metadata
    )
    VALUES (
      ${orderId},
      ${amount},
      ${providerId},
      'created',
      ${authority},
      ${serviceTitle},
      ${JSON.stringify(intentMetadata)}::jsonb
    )
    RETURNING id
  `;
  const intentId = String(intentRows[0].id);

  const origin = appOrigin(input.callbackBaseUrl);
  const callbackUrl = `${origin}/checkout/callback`;

  const created = await provider.createIntent({
    intentId,
    orderId,
    amount,
    description: serviceTitle,
    callbackUrl,
    authority,
  });

  await sql`
    UPDATE payment_intents
    SET status = 'redirected', updated_at = NOW()
    WHERE id = ${intentId}
  `;
  await sql`
    INSERT INTO payment_events (payment_intent_id, event_type, provider, payload)
    VALUES (
      ${intentId},
      'intent.redirected',
      ${providerId},
      ${JSON.stringify({ redirectUrl: created.redirectUrl, authority: created.authority })}::jsonb
    )
  `;

  return {
    orderId,
    orderNumber: Number(order.orderNumber),
    intentId,
    authority: created.authority,
    redirectUrl: created.redirectUrl.startsWith("http")
      ? created.redirectUrl
      : `${origin}${created.redirectUrl}`,
    amount,
    provider: providerId,
  };
}

export async function getMockPaymentIntent(authority: string) {
  if (!authority.startsWith("MOCK_")) return null;
  const sql = getDatabase();
  const rows = await sql`
    SELECT
      pi.id,
      pi.authority,
      pi.amount,
      pi.status,
      pi.expires_at AS "expiresAt",
      pi.description,
      o.order_number AS "orderNumber",
      o.service_title AS "serviceTitle",
      c.full_name AS "customerName"
    FROM payment_intents pi
    JOIN orders o ON o.id = pi.order_id
    JOIN customers c ON c.id = o.customer_id
    WHERE pi.authority = ${authority} AND pi.provider = 'mock'
    LIMIT 1
  `;
  return rows[0] ?? null;
}

export async function verifyCheckoutCallback(params: {
  authority: string | null;
  statusParam: string | null;
}) {
  const authority = params.authority?.trim() || "";
  if (!authority) {
    throw new CheckoutError("شناسه پرداخت یافت نشد.", 400);
  }

  const sql = getDatabase();
  const intentRows = await sql`
    SELECT
      pi.id,
      pi.order_id AS "orderId",
      pi.amount,
      pi.provider,
      pi.status,
      pi.authority,
      pi.expires_at AS "expiresAt",
      o.order_number AS "orderNumber",
      o.payment_status AS "paymentStatus",
      o.unit_price AS "unitPrice",
      o.discount
    FROM payment_intents pi
    JOIN orders o ON o.id = pi.order_id
    WHERE pi.authority = ${authority}
    LIMIT 1
  `;

  const intent = intentRows[0];
  if (!intent) {
    throw new CheckoutError("نشست پرداخت پیدا نشد.", 404);
  }

  const intentId = String(intent.id);
  const orderId = String(intent.orderId);
  const amount = Number(intent.amount);
  const providerId = String(intent.provider) as "mock" | "zarinpal";

  await sql`
    INSERT INTO payment_events (payment_intent_id, event_type, provider, payload)
    VALUES (
      ${intentId},
      'callback.received',
      ${providerId},
      ${JSON.stringify({ authority, status: params.statusParam })}::jsonb
    )
  `;

  if (intent.status === "paid" || intent.paymentStatus === "paid") {
    const existingPayment = await sql`
      SELECT ref_id AS "refId" FROM payments
      WHERE payment_intent_id = ${intentId} AND status = 'succeeded'
      LIMIT 1
    `;
    return {
      ok: true as const,
      alreadyPaid: true,
      orderId,
      orderNumber: Number(intent.orderNumber),
      amount,
      refId: existingPayment[0]?.refId ? String(existingPayment[0].refId) : null,
      message: "این پرداخت قبلاً تأیید شده است.",
    };
  }

  if (new Date(String(intent.expiresAt)).getTime() < Date.now()) {
    await sql`
      UPDATE payment_intents
      SET status = 'expired', updated_at = NOW()
      WHERE id = ${intentId} AND status NOT IN ('paid', 'expired')
    `;
    await setOrderPaymentStatus(orderId, "failed");
    throw new CheckoutError("مهلت پرداخت تمام شده است.", 410);
  }

  const provider = getPaymentProvider();
  if (provider.id !== providerId) {
    throw new CheckoutError("ارائه‌دهنده پرداخت با پیکربندی سرور هم‌خوان نیست.", 503);
  }

  const verified = await provider.verifyIntent({
    authority,
    statusParam: params.statusParam,
    amount,
  });

  await sql`
    INSERT INTO payment_events (payment_intent_id, event_type, provider, payload)
    VALUES (
      ${intentId},
      ${verified.ok ? "verify.succeeded" : "verify.failed"},
      ${providerId},
      ${JSON.stringify(verified)}::jsonb
    )
  `;

  if (!verified.ok) {
    await sql`
      UPDATE payment_intents
      SET status = ${params.statusParam === "NOK" ? "cancelled" : "failed"},
          updated_at = NOW()
      WHERE id = ${intentId} AND status <> 'paid'
    `;
    await setOrderPaymentStatus(orderId, "failed");
    return {
      ok: false as const,
      alreadyPaid: false,
      orderId,
      orderNumber: Number(intent.orderNumber),
      amount,
      refId: null,
      message: verified.message,
    };
  }

  const paymentRows = await sql`
    INSERT INTO payments (
      order_id, amount, method, note, provider, payment_intent_id, authority, ref_id, status
    )
    SELECT
      ${orderId},
      ${amount},
      'online',
      ${`پرداخت آنلاین (${providerId})`},
      ${providerId},
      ${intentId},
      ${authority},
      ${verified.refId},
      'succeeded'
    WHERE NOT EXISTS (
      SELECT 1 FROM payments WHERE payment_intent_id = ${intentId} AND status = 'succeeded'
    )
    RETURNING id, ref_id AS "refId"
  `;

  await sql`
    UPDATE payment_intents
    SET status = 'paid', verified_at = NOW(), updated_at = NOW()
    WHERE id = ${intentId}
  `;
  await setOrderPaymentStatus(orderId, "paid");

  return {
    ok: true as const,
    alreadyPaid: false,
    orderId,
    orderNumber: Number(intent.orderNumber),
    amount,
    refId: paymentRows[0]?.refId ? String(paymentRows[0].refId) : verified.refId,
    message: verified.message,
  };
}

async function setOrderPaymentStatus(orderId: string, paymentStatus: OrderPaymentStatus) {
  const sql = getDatabase();
  await sql`
    UPDATE orders
    SET payment_status = ${paymentStatus}, updated_at = NOW()
    WHERE id = ${orderId}
  `;
}
