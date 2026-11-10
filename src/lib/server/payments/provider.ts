import "server-only";
import { mockPaymentProvider } from "@/lib/server/payments/mock-provider";
import { zarinpalPaymentProvider } from "@/lib/server/payments/zarinpal-provider";
import type { PaymentProvider, PaymentProviderId } from "@/lib/server/payments/types";

export function getPaymentProviderId(): PaymentProviderId {
  const value = process.env.PAYMENT_PROVIDER?.trim().toLowerCase();
  if (value === "zarinpal") return "zarinpal";
  return "mock";
}

export function getPaymentProvider(): PaymentProvider {
  return getPaymentProviderId() === "zarinpal"
    ? zarinpalPaymentProvider
    : mockPaymentProvider;
}

export function isMockCheckoutEnabled() {
  // Test checkout stays off while public online checkout is disabled.
  if (process.env.NEXT_PUBLIC_ONLINE_CHECKOUT_ENABLED !== "true") return false;
  return getPaymentProviderId() === "mock";
}
