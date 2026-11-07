import "server-only";
import type {
  CreateIntentInput,
  CreateIntentResult,
  PaymentProvider,
  VerifyIntentInput,
  VerifyIntentResult,
} from "@/lib/server/payments/types";

/**
 * Placeholder for the real Zarinpal integration.
 * Keep create/verify signatures identical to the mock provider so the
 * checkout flow can switch via PAYMENT_PROVIDER without UI changes.
 */
export const zarinpalPaymentProvider: PaymentProvider = {
  id: "zarinpal",

  async createIntent(_input: CreateIntentInput): Promise<CreateIntentResult> {
    throw new Error("درگاه زرین‌پال هنوز پیکربندی نشده است.");
  },

  async verifyIntent(_input: VerifyIntentInput): Promise<VerifyIntentResult> {
    throw new Error("درگاه زرین‌پال هنوز پیکربندی نشده است.");
  },
};
