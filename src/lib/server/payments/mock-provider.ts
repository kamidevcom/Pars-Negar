import "server-only";
import type {
  CreateIntentInput,
  CreateIntentResult,
  PaymentProvider,
  VerifyIntentInput,
  VerifyIntentResult,
} from "@/lib/server/payments/types";

export const mockPaymentProvider: PaymentProvider = {
  id: "mock",

  async createIntent(input: CreateIntentInput): Promise<CreateIntentResult> {
    const url = new URL("/test/pay", input.callbackUrl);
    url.searchParams.set("authority", input.authority);
    return {
      authority: input.authority,
      redirectUrl: `${url.pathname}?${url.searchParams.toString()}`,
    };
  },

  async verifyIntent(input: VerifyIntentInput): Promise<VerifyIntentResult> {
    if (!input.authority.startsWith("MOCK_")) {
      return { ok: false, refId: null, message: "شناسه پرداخت آزمایشی معتبر نیست." };
    }
    if (input.statusParam !== "OK") {
      return { ok: false, refId: null, message: "پرداخت آزمایشی ناموفق یا لغو شد." };
    }
    return {
      ok: true,
      refId: `MOCK-REF-${input.authority.slice(-8).toUpperCase()}`,
      message: "پرداخت آزمایشی تأیید شد.",
    };
  },
};
