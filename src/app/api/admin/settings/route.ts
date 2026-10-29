import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { contactConfig } from "@/data/site-config";
import { writeAdminAudit } from "@/lib/server/admin-audit";
import { getDatabase } from "@/lib/server/database";
import { isAdminRequest, isSameOriginRequest } from "@/lib/server/admin-auth";
import type { ContactChannel, ContactConfiguration, SocialLink } from "@/lib/types";

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function text(value: unknown, max: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max;
}
function safeChannelHref(value: unknown) {
  if (value === undefined || value === "") return true;
  if (typeof value !== "string" || value.length > 500) return false;
  if (value.startsWith("https://")) {
    try { return new URL(value).hostname.length > 0; } catch { return false; }
  }
  return /^(tel:|mailto:|\/[^/])/.test(value);
}

function parseSettings(body: unknown): { contact: ContactConfiguration; telegramChatId: string } {
  if (!isRecord(body) || !isRecord(body.contact)) throw new Error("تنظیمات معتبر نیست.");
  const raw = body.contact;
  if (!Array.isArray(raw.channels) || raw.channels.length < 1 || raw.channels.length > 10) throw new Error("حداقل یک و حداکثر ۱۰ راه ارتباطی لازم است.");
  const channels = raw.channels.map((item): ContactChannel => {
    if (!isRecord(item) || !text(item.label, 60) || !text(item.value, 250) || !safeChannelHref(item.href)
      || typeof item.isPlaceholder !== "boolean" || (item.note !== undefined && item.note !== "" && !text(item.note, 250))) {
      throw new Error("یکی از راه‌های ارتباطی را بررسی کنید.");
    }
    return { label: item.label.trim(), value: item.value.trim(), ...(item.href ? { href: String(item.href).trim() } : {}), isPlaceholder: item.isPlaceholder, ...(item.note ? { note: String(item.note).trim() } : {}) };
  });
  if (!Array.isArray(raw.socials) || raw.socials.length > 10) throw new Error("حداکثر ۱۰ شبکه اجتماعی مجاز است.");
  const socials = raw.socials.map((item): SocialLink => {
    let validHref = false;
    if (isRecord(item) && typeof item.href === "string" && item.href.length <= 500 && item.href.startsWith("https://")) {
      try { validHref = new URL(item.href).hostname.length > 0; } catch { validHref = false; }
    }
    if (!isRecord(item) || !text(item.label, 60) || !validHref || typeof item.configured !== "boolean") {
      throw new Error("یکی از شبکه‌های اجتماعی را بررسی کنید.");
    }
    return { label: item.label.trim(), href: String(item.href).trim(), configured: item.configured };
  });
  if (!text(raw.hours, 250) || !text(raw.addressNote, 250) || typeof raw.mapConfigured !== "boolean"
    || (raw.mapNote !== undefined && raw.mapNote !== "" && !text(raw.mapNote, 250))) throw new Error("ساعات پاسخ‌گویی یا اطلاعات نشانی را بررسی کنید.");
  if (typeof body.telegramChatId !== "string" || body.telegramChatId.length > 128 || !/^[-0-9:@A-Za-z_]*$/.test(body.telegramChatId)) throw new Error("شناسه مقصد تلگرام معتبر نیست.");
  return {
    contact: {
      channels,
      hours: raw.hours.trim(),
      addressNote: raw.addressNote.trim(),
      socials,
      mapConfigured: raw.mapConfigured,
      mapNote: typeof raw.mapNote === "string" ? raw.mapNote.trim() : "",
    },
    telegramChatId: body.telegramChatId.trim(),
  };
}

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای مشاهده تنظیمات وارد پنل شوید." }, 401);
  if (!process.env.DATABASE_URL) return json({ error: "DATABASE_URL را در محیط سرور تنظیم کنید." }, 503);
  try {
    const sql = getDatabase();
    const rows = await sql`SELECT content, updated_at FROM site_settings WHERE id = 'global'` as unknown as { content: { contact?: ContactConfiguration; telegramChatId?: string }; updated_at: string }[];
    const saved = rows[0]?.content;
    return json({ contact: saved?.contact ?? contactConfig, telegramChatId: saved?.telegramChatId ?? process.env.TELEGRAM_CHAT_ID ?? "", telegramBotConfigured: Boolean(process.env.TELEGRAM_BOT_TOKEN), updatedAt: rows[0]?.updated_at ?? null });
  } catch {
    return json({ error: "تنظیمات در دسترس نیست. مهاجرت 0005 را روی پایگاه داده اجرا کنید." }, 503);
  }
}

export async function PUT(request: NextRequest) {
  if (!isAdminRequest(request)) return json({ error: "برای تغییر تنظیمات وارد پنل شوید." }, 401);
  if (!isSameOriginRequest(request)) return json({ error: "درخواست معتبر نیست." }, 403);
  if (!process.env.DATABASE_URL) return json({ error: "DATABASE_URL را در محیط سرور تنظیم کنید." }, 503);
  let settings: ReturnType<typeof parseSettings>;
  try { settings = parseSettings(await request.json()); }
  catch (error) { return json({ error: error instanceof Error ? error.message : "تنظیمات معتبر نیست." }, 422); }
  try {
    const sql = getDatabase();
    await sql`INSERT INTO site_settings (id, content) VALUES ('global', ${JSON.stringify(settings)}::jsonb)
      ON CONFLICT (id) DO UPDATE SET content = EXCLUDED.content, updated_at = NOW()`;
    await writeAdminAudit("settings.updated", "site_settings", "global", { contactChannels: settings.contact.channels.length, socialLinks: settings.contact.socials.length, telegramConfigured: Boolean(settings.telegramChatId) });
    revalidateTag("site-settings", { expire: 0 });
    return json({ saved: true });
  } catch {
    return json({ error: "ذخیره تنظیمات انجام نشد. مهاجرت 0005 را بررسی کنید." }, 503);
  }
}
