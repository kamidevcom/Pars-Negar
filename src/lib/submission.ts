import type {
  ConsultationRequest,
  ProjectInquiry,
  SubmissionResult,
} from "@/lib/types";

function simulateDelay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function generateReferenceId(prefix: string): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.floor(Math.random() * 46656)
    .toString(36)
    .toUpperCase()
    .padStart(3, "0");
  return `${prefix}-${timestamp}-${random}`;
}

export interface SubmissionPayload {
  kind: "inquiry" | "consultation";
  data: ProjectInquiry | ConsultationRequest;
}

async function submit(payload: SubmissionPayload): Promise<SubmissionResult> {
  await simulateDelay(900);
  return {
    ok: true,
    referenceId: generateReferenceId(
      payload.kind === "inquiry" ? "REQ" : "CON",
    ),
    submittedAt: new Date().toISOString(),
    message:
      "درخواست شما به‌صورت محلی ثبت شد. این نسخه نمایشی است و اطلاعات به سرور ارسال نشده است؛ در نسخه متصل، درخواست مستقیماً وارد صف بررسی می‌شود.",
  };
}

export async function submitProjectInquiry(
  data: ProjectInquiry,
): Promise<SubmissionResult> {
  return submit({ kind: "inquiry", data });
}

export async function submitConsultationRequest(
  data: ConsultationRequest,
): Promise<SubmissionResult> {
  return submit({ kind: "consultation", data });
}
