import "server-only";

const fieldLabels: Record<string, string> = {
  name: "نام",
  fullName: "نام و نام خانوادگی",
  phone: "شماره تماس",
  email: "ایمیل",
  businessName: "نام کسب‌وکار",
  businessType: "نوع کسب‌وکار",
  category: "دسته‌بندی خدمت",
  service: "خدمت موردنظر",
  package: "پکیج انتخابی",
  budget: "بودجه تقریبی",
  timeline: "زمان‌بندی",
  preferredContact: "روش ارتباط ترجیحی",
  contactMethod: "روش ارتباط",
  description: "توضیحات",
  message: "پیام",
};

function displayValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "بله" : "خیر";
  if (Array.isArray(value)) return value.map(displayValue).join("، ");
  if (typeof value === "object") return JSON.stringify(value) ?? "[مقدار پیچیده]";
  return String(value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim();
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

export async function sendSubmissionTelegramNotification(
  submission: unknown,
  referenceId: string,
): Promise<"sent" | "disabled" | "failed"> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) return "disabled";
  if (!submission || typeof submission !== "object" || Array.isArray(submission)) return "failed";

  const record = submission as Record<string, unknown>;
  const details = Object.entries(record)
    .filter(([key, value]) => !["consent", "kind", "website"].includes(key) && value !== undefined)
    .map(([key, value]) => `${fieldLabels[key] ?? key}: ${displayValue(value)}`);
  const kindLabel = record.kind === "inquiry"
    ? "درخواست پروژه"
    : record.kind === "consultation"
      ? "درخواست مشاوره / تماس"
      : "درخواست جدید";
  const lines = [
    `درخواست جدید پارس نگار | ${kindLabel}`,
    `کد پیگیری: ${referenceId}`,
    "",
    ...details,
  ];
  const messages = splitTelegramMessages(lines, 3900);

  try {
    for (const message of messages) {
      const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text: message, disable_web_page_preview: true }),
        cache: "no-store",
        signal: AbortSignal.timeout(4500),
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
