import { NextRequest, NextResponse } from "next/server";
import { isOnlineCheckoutEnabled } from "@/lib/checkout-flags";
import {
  CheckoutError,
  createWebsiteCheckout,
  createWebsiteCheckoutFromServices,
} from "@/lib/server/payments/checkout";
import { isSameOriginRequest } from "@/lib/server/admin-auth";

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function requestOrigin(request: NextRequest) {
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") || "http";
  if (!host) return request.nextUrl.origin;
  return `${proto}://${host}`;
}

function readStringArray(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.filter((entry): entry is string => typeof entry === "string");
}

export async function POST(request: NextRequest) {
  if (!isOnlineCheckoutEnabled()) {
    return json(
      { error: "پرداخت آنلاین فعلاً فعال نیست. از مسیر ثبت درخواست سفارش استفاده کنید." },
      503,
    );
  }
  if (!process.env.DATABASE_URL) {
    return json({ error: "پایگاه داده پیکربندی نشده است." }, 503);
  }
  if (!isSameOriginRequest(request)) {
    return json({ error: "درخواست معتبر نیست." }, 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "درخواست معتبر نیست." }, 400);
  }
  if (!body || typeof body !== "object") {
    return json({ error: "اطلاعات خرید معتبر نیست." }, 422);
  }

  const value = body as Record<string, unknown>;
  const serviceSlugs = readStringArray(value.serviceSlugs);
  const callbackBaseUrl = requestOrigin(request);
  const contact = {
    fullName: typeof value.fullName === "string" ? value.fullName : "",
    mobile: typeof value.mobile === "string" ? value.mobile : "",
    email: typeof value.email === "string" ? value.email : undefined,
    description: typeof value.description === "string" ? value.description : undefined,
    callbackBaseUrl,
  };

  try {
    const result = serviceSlugs.length
      ? await createWebsiteCheckoutFromServices({ ...contact, serviceSlugs })
      : await createWebsiteCheckout({
          ...contact,
          serviceSlug: typeof value.serviceSlug === "string" ? value.serviceSlug : undefined,
          serviceTitle: typeof value.serviceTitle === "string" ? value.serviceTitle : "",
          amount: Number(value.amount),
        });
    return json(result, 201);
  } catch (error) {
    if (error instanceof CheckoutError) {
      return json({ error: error.message }, error.status);
    }
    console.error("[checkout/create]", error);
    return json({ error: "ثبت خرید انجام نشد." }, 503);
  }
}
