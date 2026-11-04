import { after, NextResponse, type NextRequest } from "next/server";
import { isSameOriginRequest } from "@/lib/server/admin-auth";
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
  // Behind Liara, request.url may be an internal origin while the browser
  // Origin is the public domain — compare Host / X-Forwarded-Host instead.
  if (!isSameOriginRequest(request) || request.headers.get("sec-fetch-site") === "cross-site") {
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
    let ipHash: string;
    try {
      ipHash = getClientIpHash(ip);
    } catch {
      console.error("[api/submissions] SUBMISSION_HASH_SECRET is missing or invalid.");
      return reply({
        ok: false,
        message: process.env.NODE_ENV === "development"
          ? "SUBMISSION_HASH_SECRET در محیط توسعه تنظیم نشده است."
          : "ثبت درخواست موقتاً ممکن نیست. لطفاً کمی بعد دوباره تلاش کنید.",
      }, 503);
    }

    const saved = await saveSubmission(submission, ipHash);
    if (!saved.ok) {
      return reply({ ok: false, message: "تعداد درخواست‌ها زیاد است. چند دقیقه دیگر دوباره تلاش کنید." }, 429);
    }

    try {
      after(async () => {
        try {
          const notification = await sendSubmissionTelegramNotification(
            submission,
            saved.referenceId,
            saved.submittedAt,
          );
          if (notification === "failed") {
            console.error("[api/submissions] Telegram notification delivery failed.");
          } else if (notification === "disabled") {
            console.error(
              "[api/submissions] Telegram notification disabled. On Liara set TELEGRAM_NOTIFY_URL and TELEGRAM_NOTIFY_SECRET; on Vercel keep TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, and TELEGRAM_NOTIFY_SECRET.",
            );
          } else {
            console.info("[api/submissions] Telegram notification sent.");
          }
        } catch (error) {
          console.error("[api/submissions] Telegram notification threw unexpectedly.", error);
        }
      });
    } catch (error) {
      // Notification scheduling must never fail the successful save response.
      console.error("[api/submissions] after() scheduling failed; submission was still saved.", error);
    }

    return reply({
      ...saved,
      message: "درخواست شما ثبت شد و برای بررسی ارسال شد. در ساعات پاسخ‌گویی با شما هماهنگ می‌کنیم.",
    }, 201);
  } catch (error) {
    if (error instanceof SubmissionInputError) {
      return reply({ ok: false, message: error.message }, error.status);
    }
    console.error("[api/submissions] Database or server error while saving a form submission.", error);
    return reply({ ok: false, message: "ثبت درخواست موقتاً ممکن نیست. لطفاً کمی بعد دوباره تلاش کنید." }, 503);
  }
}
