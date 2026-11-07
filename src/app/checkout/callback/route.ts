import { NextRequest, NextResponse } from "next/server";
import {
  CheckoutError,
  verifyCheckoutCallback,
} from "@/lib/server/payments/checkout";

function resultRedirect(
  request: NextRequest,
  params: Record<string, string>,
) {
  const url = request.nextUrl.clone();
  url.pathname = "/checkout/result";
  url.search = "";
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  return NextResponse.redirect(url);
}

export async function GET(request: NextRequest) {
  const authority =
    request.nextUrl.searchParams.get("Authority") ||
    request.nextUrl.searchParams.get("authority");
  const statusParam =
    request.nextUrl.searchParams.get("Status") ||
    request.nextUrl.searchParams.get("status");

  try {
    const result = await verifyCheckoutCallback({ authority, statusParam });
    if (result.ok) {
      return resultRedirect(request, {
        status: "paid",
        order: String(result.orderNumber),
        amount: String(result.amount),
        ...(result.refId ? { ref: result.refId } : {}),
        ...(result.alreadyPaid ? { reused: "1" } : {}),
      });
    }
    return resultRedirect(request, {
      status: "failed",
      order: String(result.orderNumber),
      amount: String(result.amount),
      message: result.message,
    });
  } catch (error) {
    const message =
      error instanceof CheckoutError ? error.message : "تأیید پرداخت انجام نشد.";
    return resultRedirect(request, {
      status: "failed",
      message,
    });
  }
}
