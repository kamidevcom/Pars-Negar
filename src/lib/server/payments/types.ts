export type PaymentProviderId = "mock" | "zarinpal";

export type PaymentIntentStatus =
  | "created"
  | "redirected"
  | "paid"
  | "failed"
  | "cancelled"
  | "expired";

export type OrderPaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "refunded";

export interface CreateIntentInput {
  intentId: string;
  orderId: string;
  amount: number;
  description: string;
  callbackUrl: string;
  authority: string;
}

export interface CreateIntentResult {
  redirectUrl: string;
  authority: string;
}

export interface VerifyIntentInput {
  authority: string;
  statusParam: string | null;
  amount: number;
}

export interface VerifyIntentResult {
  ok: boolean;
  refId: string | null;
  message: string;
}

export interface PaymentProvider {
  id: PaymentProviderId;
  createIntent(input: CreateIntentInput): Promise<CreateIntentResult>;
  verifyIntent(input: VerifyIntentInput): Promise<VerifyIntentResult>;
}
