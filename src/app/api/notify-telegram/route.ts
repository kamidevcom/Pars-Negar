import { NextResponse, type NextRequest } from "next/server";
import {
  isTelegramNotifyAuthorized,
  normalizeRelayMessages,
  sendTelegramMessagesDirect,
} from "@/lib/server/telegram";

export const runtime = "nodejs";

function reply(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function POST(request: NextRequest) {
  if (!isTelegramNotifyAuthorized(request.headers.get("authorization"))) {
    return reply({ ok: false, message: "Unauthorized" }, 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return reply({ ok: false, message: "Invalid JSON" }, 400);
  }

  const messages = normalizeRelayMessages(
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as { messages?: unknown }).messages
      : null,
  );
  if (!messages) {
    return reply({ ok: false, message: "Invalid messages payload" }, 400);
  }

  const result = await sendTelegramMessagesDirect(messages);
  if (result === "disabled") {
    return reply({ ok: false, message: "Telegram is not configured on this host" }, 503);
  }
  if (result === "failed") {
    return reply({ ok: false, message: "Telegram delivery failed" }, 502);
  }
  return reply({ ok: true });
}
