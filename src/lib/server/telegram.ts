import "server-only";

import { timingSafeEqual } from "node:crypto";
import { categories } from "@/data/categories";
import { getPackages, getServices } from "@/lib/data";
import { readSiteSettings } from "@/lib/server/site-settings";

const fieldLabels: Record<string, string> = {
  name: "👤 نام و نام خانوادگی",
  contactValue: "📞 راه تماس",
  preferredContact: "💬 روش ارتباط ترجیحی",
  messageChannel: "📲 پیام‌رسان ترجیحی",
  businessName: "🏪 نام کسب‌وکار",
  businessType: "🏢 حوزه فعالیت",
  serviceCategorySlug: "🧭 حوزه خدمت",
  serviceSlug: "🛠 خدمت موردنظر",
  selectedPackages: "📦 بسته‌های انتخاب‌شده از سبد",
  packageSlug: "📦 بستهٔ انتخابی",
  diagnosis: "🩺 نیازسنجی سریع",
  selectedServices: "🛒 خدمات انتخاب‌شده",
  needDescription: "📝 شرح درخواست",
  problemDescription: "📝 شرح درخواست",
  budgetRange: "💰 بودجهٔ تقریبی",
  timeline: "🗓 زمان‌بندی",
};

const fieldOrder = [
  "name", "businessName", "businessType", "contactValue", "preferredContact", "messageChannel", "diagnosis",
  "serviceCategorySlug", "serviceSlug", "selectedServices", "selectedPackages", "packageSlug", "needDescription",
  "problemDescription", "budgetRange", "timeline",
];

const preferredContactLabels: Record<string, string> = {
  phone: "تماس تلفنی",
  message: "پیام متنی",
  email: "ایمیل",
};

const messageChannelLabels: Record<string, string> = {
  sms: "پیامک",
  telegram: "تلگرام",
  whatsapp: "واتساپ",
  eitaa: "ایتا",
  bale: "بله",
};

const MAX_RELAY_MESSAGES = 8;
const MAX_RELAY_MESSAGE_LENGTH = 4096;

function displayValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "بله" : "خیر";
  if (Array.isArray(value)) return value.map(displayValue).join("، ");
  if (typeof value === "object") return JSON.stringify(value) ?? "[مقدار پیچیده]";
  return String(value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim();
}

function catalogLabel(items: readonly unknown[], slug: string) {
  const item = items.find((candidate): candidate is Record<string, unknown> =>
    Boolean(candidate && typeof candidate === "object" && !Array.isArray(candidate)
      && "slug" in candidate && candidate.slug === slug),
  );
  const label = item && [item.title, item.name, item.label].find((value) => typeof value === "string");
  return typeof label === "string" ? label : slug.replaceAll("-", " ");
}

function formatFieldValue(key: string, value: unknown, services: Awaited<ReturnType<typeof getServices>>, packages: Awaited<ReturnType<typeof getPackages>>) {
  if (key === "selectedServices" && Array.isArray(value)) {
    return value.map((item) => item && typeof item === "object" && "title" in item ? String(item.title) : "").filter(Boolean).join("، ");
  }
  if (key === "selectedPackages" && Array.isArray(value)) {
    return value.map((item) => item && typeof item === "object" && "title" in item ? String(item.title) : "").filter(Boolean).join("، ");
  }
  if (key === "preferredContact" && typeof value === "string") {
    return preferredContactLabels[value] ?? value;
  }
  if (key === "messageChannel" && typeof value === "string") {
    return messageChannelLabels[value] ?? value;
  }
  if (key === "serviceCategorySlug" && typeof value === "string") {
    return catalogLabel(categories, value);
  }
  if (key === "serviceSlug" && typeof value === "string") {
    return catalogLabel(services, value);
  }
  if (key === "packageSlug" && typeof value === "string") {
    return catalogLabel(packages, value);
  }
  return displayValue(value);
}

function splitTelegramMessages(lines: string[], limit: number) {
  const messages: string[] = [];
  let current = "";
  for (const originalLine of lines) {
    let line = originalLine;
    while (line.length > limit) {
      if (current) messages.push(current);
      current = line.slice(0, limit);
      line = line.slice(limit);
      messages.push(current);
      current = "";
    }
    if (line && current.length + line.length + 1 > limit) {
      messages.push(current);
      current = line;
    } else if (line) {
      current = current ? `${current}\n${line}` : line;
    }
  }
  if (current) messages.push(current);
  return messages;
}

export function isTelegramNotifyAuthorized(headerValue: string | null): boolean {
  const expected = process.env.TELEGRAM_NOTIFY_SECRET;
  if (!expected || !headerValue) return false;
  const provided = headerValue.startsWith("Bearer ") ? headerValue.slice(7) : headerValue;
  const expectedBuffer = Buffer.from(expected);
  const providedBuffer = Buffer.from(provided);
  if (expectedBuffer.length !== providedBuffer.length) return false;
  return timingSafeEqual(expectedBuffer, providedBuffer);
}

export function normalizeRelayMessages(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_RELAY_MESSAGES) return null;
  const messages: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") return null;
    const text = item.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim();
    if (!text || text.length > MAX_RELAY_MESSAGE_LENGTH) return null;
    messages.push(text);
  }
  return messages;
}

async function resolveChatId() {
  const settings = await readSiteSettings();
  return settings.telegramChatId ?? process.env.TELEGRAM_CHAT_ID ?? null;
}

export async function sendTelegramMessagesDirect(
  messages: string[],
): Promise<"sent" | "disabled" | "failed"> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const apiBaseUrl = (process.env.TELEGRAM_API_BASE_URL || "https://api.telegram.org").replace(/\/+$/, "");
  const chatId = await resolveChatId();
  if (!botToken || !chatId) return "disabled";

  try {
    for (const message of messages) {
      const response = await fetch(`${apiBaseUrl}/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text: message, disable_web_page_preview: true }),
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) return "failed";
      const result: unknown = await response.json();
      if (!result || typeof result !== "object" || !("ok" in result) || result.ok !== true) return "failed";
    }
    return "sent";
  } catch {
    return "failed";
  }
}

async function sendTelegramMessagesViaRelay(
  messages: string[],
): Promise<"sent" | "disabled" | "failed"> {
  const notifyUrl = process.env.TELEGRAM_NOTIFY_URL?.trim();
  const notifySecret = process.env.TELEGRAM_NOTIFY_SECRET;
  if (!notifyUrl || !notifySecret) return "disabled";

  try {
    const response = await fetch(notifyUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${notifySecret}`,
      },
      body: JSON.stringify({ messages }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return "failed";
    const result: unknown = await response.json().catch(() => null);
    if (!result || typeof result !== "object" || !("ok" in result) || result.ok !== true) return "failed";
    return "sent";
  } catch {
    return "failed";
  }
}

export async function deliverTelegramMessages(
  messages: string[],
): Promise<"sent" | "disabled" | "failed"> {
  if (messages.length === 0) return "failed";
  if (process.env.TELEGRAM_NOTIFY_URL?.trim() && process.env.TELEGRAM_NOTIFY_SECRET) {
    return sendTelegramMessagesViaRelay(messages);
  }
  return sendTelegramMessagesDirect(messages);
}

export async function sendSubmissionTelegramNotification(
  submission: unknown,
  referenceId: string,
  submittedAt: string,
): Promise<"sent" | "disabled" | "failed"> {
  const usingRelay = Boolean(
    process.env.TELEGRAM_NOTIFY_URL?.trim() && process.env.TELEGRAM_NOTIFY_SECRET,
  );
  if (!usingRelay && !process.env.TELEGRAM_BOT_TOKEN) return "disabled";
  if (!usingRelay && !(await resolveChatId())) return "disabled";
  if (!submission || typeof submission !== "object" || Array.isArray(submission)) return "failed";

  const record = submission as Record<string, unknown>;
  const [services, packages] = await Promise.all([getServices(), getPackages()]);
  const data = record.data && typeof record.data === "object" && !Array.isArray(record.data)
    ? record.data as Record<string, unknown>
    : record;
  const details = Object.entries(data)
    .filter(([key, value]) => key !== "consent" && value !== undefined)
    .sort(([left], [right]) => {
      const leftOrder = fieldOrder.indexOf(left);
      const rightOrder = fieldOrder.indexOf(right);
      return (leftOrder < 0 ? Number.MAX_SAFE_INTEGER : leftOrder)
        - (rightOrder < 0 ? Number.MAX_SAFE_INTEGER : rightOrder);
    })
    .map(([key, value]) => `${fieldLabels[key] ?? `• ${key}`}: ${formatFieldValue(key, value, services, packages)}`);
  const kindLabel = record.kind === "inquiry"
    ? "درخواست پروژه"
    : record.kind === "consultation"
      ? "درخواست مشاوره / تماس"
      : "درخواست جدید";
  const formattedDate = new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Tehran",
  }).format(new Date(submittedAt));
  const lines = [
    "🔔 درخواست جدید پارس نگار",
    `📋 نوع درخواست: ${kindLabel}`,
    `🆔 کد پیگیری: ${referenceId}`,
    `🕒 زمان ثبت: ${formattedDate}`,
    "━━━━━━━━━━━━━━━━━━",
    "",
    ...details,
  ];
  return deliverTelegramMessages(splitTelegramMessages(lines, 3900));
}
