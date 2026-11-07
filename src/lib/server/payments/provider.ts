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
  return getPaymentProviderId() === "mock";
}
