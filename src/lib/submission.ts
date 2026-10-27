import type { ConsultationRequest, ProjectInquiry, SubmissionResult } from "@/lib/types";

export interface SubmissionPayload {
  kind: "inquiry" | "consultation";
  data: ProjectInquiry | ConsultationRequest;
}

async function submit(payload: SubmissionPayload): Promise<SubmissionResult> {
  try {
    const response = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, website: "" }),
      cache: "no-store",
    });
    const result = (await response.json()) as Partial<SubmissionResult>;
    if (response.ok && result.ok && result.referenceId && result.submittedAt) {
      return {
        ok: true,
        referenceId: result.referenceId,
        submittedAt: result.submittedAt,
        message: result.message || "درخواست شما برای بررسی ارسال شد.",
      };
    }
    return {
      ok: false,
      referenceId: "",
      submittedAt: "",
      message: result.message || "ثبت درخواست موقتاً ممکن نیست. کمی بعد دوباره تلاش کنید.",
    };
  } catch {
    return {
      ok: false,
      referenceId: "",
      submittedAt: "",
      message: "ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی و دوباره تلاش کنید.",
    };
  }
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
