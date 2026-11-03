import "server-only";
import { createHmac, randomUUID } from "node:crypto";
import { categories } from "@/data/categories";
import { getPackages, getServices } from "@/lib/data";
import { getDatabase } from "@/lib/server/database";
import { normalizePhoneInput, validateConsultation, validateInquiry } from "@/lib/validation";
import type {
  ConsultationRequest,
  MessageChannel,
  PreferredContactMethod,
  ProjectInquiry,
  ServiceCategorySlug,
} from "@/lib/types";

export const MAX_SUBMISSION_BYTES = 16 * 1024;
const MAX_DESCRIPTION_LENGTH = 2_000;
const RATE_LIMIT = 5;
const RATE_WINDOW_SECONDS = 10 * 60;

type SubmissionKind = "inquiry" | "consultation";

export interface ValidSubmission {
  kind: SubmissionKind;
  data: ProjectInquiry | ConsultationRequest;
}

export class SubmissionInputError extends Error {
  constructor(message: string, readonly status = 422) {
    super(message);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readPreferredContact(value: unknown): PreferredContactMethod | null {
  return value === "phone" || value === "message" || value === "email"
    ? value
    : null;
}

function readMessageChannel(value: unknown): MessageChannel | undefined {
  return value === "sms" || value === "telegram" || value === "whatsapp" || value === "eitaa" || value === "bale"
    ? value
    : undefined;
}

function readText(
  value: unknown,
  label: string,
  { required = false, maxLength = 240 }: { required?: boolean; maxLength?: number } = {},
): string | undefined {
  if (value === undefined || value === null || value === "") {
    if (required) throw new SubmissionInputError(`${label} الزامی است.`);
    return undefined;
  }
  if (typeof value !== "string") throw new SubmissionInputError(`${label} معتبر نیست.`);
  const normalized = value.trim();
  if (normalized.length > maxLength) {
    throw new SubmissionInputError(`${label} بیش از حد طولانی است.`);
  }
  if (required && !normalized) throw new SubmissionInputError(`${label} الزامی است.`);
  return normalized || undefined;
}

function readOptionalSlug(value: unknown, allowed: string[], label: string) {
  const slug = readText(value, label, { maxLength: 100 });
  if (slug && !allowed.includes(slug)) {
    throw new SubmissionInputError(`${label} انتخاب‌شده معتبر نیست.`);
  }
  return slug;
}

export async function parseSubmission(value: unknown): Promise<ValidSubmission> {
  if (!isRecord(value) || !isRecord(value.data)) {
    throw new SubmissionInputError("ساختار درخواست معتبر نیست.");
  }

  const { kind } = value;
  const input = value.data;
  if (kind !== "inquiry" && kind !== "consultation") {
    throw new SubmissionInputError("نوع درخواست معتبر نیست.");
  }

  const preferredContact = readPreferredContact(input.preferredContact);
  if (!preferredContact) throw new SubmissionInputError("روش تماس انتخاب‌شده معتبر نیست.");

  const name = readText(input.name, "نام و نام خانوادگی", { required: true, maxLength: 120 })!;
  const rawContact = readText(input.contactValue, "راه تماس", { required: true, maxLength: 254 })!;
  const contactValue = preferredContact === "email"
    ? rawContact.toLowerCase()
    : normalizePhoneInput(rawContact);
  const consent = input.consent === true;

  if (kind === "consultation") {
    const messageChannel = preferredContact === "message"
      ? readMessageChannel(input.messageChannel)
      : undefined;
    if (preferredContact === "message" && !messageChannel) {
      throw new SubmissionInputError("پیام‌رسان ترجیحی را انتخاب کنید.");
    }
    const data: ConsultationRequest = {
      name,
      contactValue,
      preferredContact,
      ...(messageChannel ? { messageChannel } : {}),
      businessType: readText(input.businessType, "نوع کسب‌وکار"),
      problemDescription: readText(input.problemDescription, "شرح نیاز", {
        required: true,
        maxLength: MAX_DESCRIPTION_LENGTH,
      })!,
      consent,
    };
    const errors = validateConsultation(data);
    if (Object.keys(errors).length) {
      throw new SubmissionInputError(Object.values(errors)[0] ?? "اطلاعات درخواست معتبر نیست.");
    }
    return { kind, data };
  }

  const categorySlug = readOptionalSlug(
    input.serviceCategorySlug,
    categories.map((category) => category.slug),
    "حوزه خدمت",
  ) as ServiceCategorySlug | undefined;
  const [services, packages] = await Promise.all([getServices(), getPackages()]);
  const serviceSlug = readOptionalSlug(
    input.serviceSlug,
    services.map((service) => service.slug),
    "خدمت",
  );
  const requestedSlugs = input.selectedServiceSlugs === undefined ? [] : input.selectedServiceSlugs;
  if (!Array.isArray(requestedSlugs) || requestedSlugs.length > 30 || requestedSlugs.some((slug) => typeof slug !== "string")) {
    throw new SubmissionInputError("فهرست خدمات انتخاب‌شده معتبر نیست.");
  }
  const selectedServiceSlugs = [...new Set(requestedSlugs.map((slug) => readOptionalSlug(slug, services.map((service) => service.slug), "خدمت انتخاب‌شده")).filter((slug): slug is string => Boolean(slug)))];
  const selectedServices = selectedServiceSlugs.map((slug) => {
    const service = services.find((item) => item.slug === slug)!;
    return { slug, title: service.title, priceAmount: service.priceAmount, priceType: service.priceType };
  });
  const requestedPackageSlugs = input.selectedPackageSlugs === undefined ? [] : input.selectedPackageSlugs;
  if (!Array.isArray(requestedPackageSlugs) || requestedPackageSlugs.length > 10 || requestedPackageSlugs.some((slug) => typeof slug !== "string")) {
    throw new SubmissionInputError("فهرست بسته‌های انتخاب‌شده معتبر نیست.");
  }
  const selectedPackageSlugs = [...new Set(requestedPackageSlugs
    .map((slug) => readOptionalSlug(slug, packages.map((pkg) => pkg.slug), "بستهٔ انتخاب‌شده"))
    .filter((slug): slug is string => Boolean(slug)))];
  const selectedPackages = selectedPackageSlugs.map((slug) => {
    const pkg = packages.find((item) => item.slug === slug)!;
    return { slug, title: pkg.title };
  });
  const packageSlug = readOptionalSlug(
    input.packageSlug,
    packages.map((pkg) => pkg.slug),
    "بسته خدمت",
  );
  const requestedDiagnosis = input.diagnosis === undefined ? [] : input.diagnosis;
  if (!Array.isArray(requestedDiagnosis) || requestedDiagnosis.length > 12 || requestedDiagnosis.some((line) => typeof line !== "string")) {
    throw new SubmissionInputError("پاسخ‌های نیازسنجی معتبر نیست.");
  }
  const diagnosis = requestedDiagnosis
    .map((line) => readText(line, "پاسخ نیازسنجی", { maxLength: 1_000 }))
    .filter((line): line is string => Boolean(line));
  if (serviceSlug && categorySlug) {
    const service = services.find((item) => item.slug === serviceSlug);
    if (service?.categorySlug !== categorySlug) {
      throw new SubmissionInputError("خدمت انتخاب‌شده با حوزه خدمت هم‌خوانی ندارد.");
    }
  }

  const messageChannel = preferredContact === "message"
    ? readMessageChannel(input.messageChannel)
    : undefined;
  if (preferredContact === "message" && !messageChannel) {
    throw new SubmissionInputError("پیام‌رسان ترجیحی را انتخاب کنید.");
  }

  const data: ProjectInquiry = {
    name,
    contactValue,
    preferredContact,
    ...(messageChannel ? { messageChannel } : {}),
    consent,
    businessName: readText(input.businessName, "نام کسب‌وکار"),
    businessType: readText(input.businessType, "نوع کسب‌وکار"),
    serviceCategorySlug: categorySlug,
    serviceSlug,
    ...(selectedServices.length ? { selectedServiceSlugs, selectedServices } : {}),
    ...(selectedPackages.length ? { selectedPackages } : {}),
    packageSlug,
    ...(diagnosis.length ? { diagnosis } : {}),
    needDescription: readText(input.needDescription, "شرح نیاز", {
      required: true,
      maxLength: MAX_DESCRIPTION_LENGTH,
    })!,
    budgetRange: readText(input.budgetRange, "بودجه", { maxLength: 120 }),
    timeline: readText(input.timeline, "زمان‌بندی", { maxLength: 120 }),
  };
  const errors = validateInquiry(data);
  if (Object.keys(errors).length) {
    throw new SubmissionInputError(Object.values(errors)[0] ?? "اطلاعات درخواست معتبر نیست.");
  }
  return { kind, data };
}

export function getClientIpHash(ip: string | null) {
  const secret = process.env.SUBMISSION_HASH_SECRET;
  if (!secret) throw new Error("SUBMISSION_HASH_SECRET is not configured.");
  return createHmac("sha256", secret).update(ip || "unknown").digest("hex");
}

export async function saveSubmission(
  submission: ValidSubmission,
  ipHash: string,
) {
  const sql = getDatabase();
  const now = new Date();
  const windowStart = new Date(
    Math.floor(now.getTime() / (RATE_WINDOW_SECONDS * 1_000)) * RATE_WINDOW_SECONDS * 1_000,
  );

  const rateRows = await sql`
    INSERT INTO submission_rate_limits (ip_hash, window_start, request_count)
    VALUES (${ipHash}, ${windowStart.toISOString()}, 1)
    ON CONFLICT (ip_hash, window_start)
    DO UPDATE SET request_count = submission_rate_limits.request_count + 1
    RETURNING request_count
  `;
  if (Number(rateRows[0]?.request_count) > RATE_LIMIT) {
    return { ok: false as const, rateLimited: true as const };
  }

  const prefix = submission.kind === "inquiry" ? "REQ" : "CON";
  const referenceId = `${prefix}-${randomUUID().slice(0, 8).toUpperCase()}`;
  const submittedAt = now.toISOString();
  const rows = await sql`
    INSERT INTO form_submissions (kind, reference_id, requester_name, contact_value, preferred_contact, payload)
    VALUES (
      ${submission.kind},
      ${referenceId},
      ${submission.data.name},
      ${submission.data.contactValue},
      ${submission.data.preferredContact},
      ${JSON.stringify(submission.data)}::jsonb
    )
    RETURNING created_at
  `;

  // Rate-limit buckets contain no raw IP addresses and expire automatically from the working set.
  if (now.getUTCMinutes() === 0 && now.getUTCSeconds() < 10) {
    await sql`DELETE FROM submission_rate_limits WHERE window_start < ${new Date(now.getTime() - 86_400_000).toISOString()}`;
  }

  return {
    ok: true as const,
    referenceId,
    submittedAt: new Date(rows[0].created_at as string | Date).toISOString(),
  };
}
