import { after, NextResponse, type NextRequest } from "next/server";
import {
  getClientIpHash,
  MAX_SUBMISSION_BYTES,
  parseSubmission,
  saveSubmission,
  SubmissionInputError,
} from "@/lib/server/submissions";
import { sendSubmissionTelegramNotification } from "@/lib/server/telegram";

function reply(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

async function readLimitedBody(request: Request) {
  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > MAX_SUBMISSION_BYTES) throw new SubmissionInputError("حجم درخواست بیش از حد مجاز است.", 413);
  if (!request.body) throw new SubmissionInputError("متن درخواست خالی است.");

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > MAX_SUBMISSION_BYTES) {
      await reader.cancel();
      throw new SubmissionInputError("حجم درخواست بیش از حد مجاز است.", 413);
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return JSON.parse(new TextDecoder().decode(bytes)) as unknown;
  } catch {
    throw new SubmissionInputError("ساختار JSON درخواست معتبر نیست.", 400);
  }
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return reply({ ok: false, message: "مبدأ درخواست معتبر نیست." }, 403);
  }
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return reply({ ok: false, message: "مبدأ درخواست معتبر نیست." }, 403);
  }
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return reply({ ok: false, message: "نوع محتوای درخواست معتبر نیست." }, 415);
  }

  try {
    const body = await readLimitedBody(request);
    if (typeof body === "object" && body !== null && "website" in body && body.website) {
      return reply({
        ok: true,
        referenceId: `REQ-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
        submittedAt: new Date().toISOString(),
        message: "درخواست شما ثبت شد.",
      }, 201);
    }

    const submission = await parseSubmission(body);
    const forwardedIps = request.headers.get("x-forwarded-for");
    const ip = request.headers.get("x-real-ip") || forwardedIps?.split(",").at(-1)?.trim() || null;
    const saved = await saveSubmission(submission, getClientIpHash(ip));
    if (!saved.ok) {
      return reply({ ok: false, message: "تعداد درخواست‌ها زیاد است. چند دقیقه دیگر دوباره تلاش کنید." }, 429);
    }

    after(async () => {
      const notification = await sendSubmissionTelegramNotification(
        submission,
        saved.referenceId,
        saved.submittedAt,
      );
      if (notification === "failed") {
        console.error("[api/submissions] Telegram notification delivery failed.");
      }
    });

    return reply({
      ...saved,
      message: "درخواست شما ثبت شد و برای بررسی ارسال شد. در ساعات پاسخ‌گویی با شما هماهنگ می‌کنیم.",
    }, 201);
  } catch (error) {
    if (error instanceof SubmissionInputError) {
      return reply({ ok: false, message: error.message }, error.status);
    }
    console.error("[api/submissions] Database or server error while saving a form submission.");
    return reply({ ok: false, message: "ثبت درخواست موقتاً ممکن نیست. لطفاً کمی بعد دوباره تلاش کنید." }, 503);
  }
}
