import { toEnglishDigits } from "@/lib/format";
import type {
  ConsultationRequest,
  ProjectInquiry,
} from "@/lib/types";

export type FieldErrors<T extends string = string> = Partial<Record<T, string>>;

export function normalizePhoneInput(value: string): string {
  return toEnglishDigits(value).replace(/[\s-]/g, "");
}

export function isValidPhone(value: string): boolean {
  const normalized = normalizePhoneInput(value);
  return /^0\d{10}$/.test(normalized);
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export const MIN_DESCRIPTION_LENGTH = 20;

export type InquiryFieldName =
  | "name"
  | "contactValue"
  | "needDescription"
  | "consent";

export function validateInquiry(
  data: ProjectInquiry,
): FieldErrors<InquiryFieldName> {
  const errors: FieldErrors<InquiryFieldName> = {};

  if (!data.name.trim()) {
    errors.name = "نام و نام خانوادگی را وارد کنید.";
  } else if (data.name.trim().length < 3) {
    errors.name = "نام باید حداقل ۳ نویسه باشد.";
  }

  if (!data.contactValue.trim()) {
    errors.contactValue =
      data.preferredContact === "email"
        ? "ایمیل خود را وارد کنید."
        : "شماره تماس خود را وارد کنید.";
  } else if (data.preferredContact === "email") {
    if (!isValidEmail(data.contactValue)) {
      errors.contactValue = "قالب ایمیل صحیح نیست؛ مثال: name@example.com";
    }
  } else if (!isValidPhone(data.contactValue)) {
    errors.contactValue =
      "شماره تماس باید ۱۱ رقم و با صفر شروع شود؛ مثال: ۰۹۱۲۳۴۵۶۷۸۹";
  }

  if (!data.needDescription.trim()) {
    errors.needDescription = "توضیح نیاز کسب‌وکار را بنویسید.";
  } else if (data.needDescription.trim().length < MIN_DESCRIPTION_LENGTH) {
    errors.needDescription = `توضیح باید حداقل ${MIN_DESCRIPTION_LENGTH} نویسه باشد تا بتوانیم درست بررسی کنیم.`;
  }

  if (!data.consent) {
    errors.consent = "برای ثبت درخواست، تأیید تماس ضروری است.";
  }

  return errors;
}

export type ConsultationFieldName =
  | "name"
  | "contactValue"
  | "problemDescription"
  | "consent";

export function validateConsultation(
  data: ConsultationRequest,
): FieldErrors<ConsultationFieldName> {
  const errors: FieldErrors<ConsultationFieldName> = {};

  if (!data.name.trim()) {
    errors.name = "نام و نام خانوادگی را وارد کنید.";
  } else if (data.name.trim().length < 3) {
    errors.name = "نام باید حداقل ۳ نویسه باشد.";
  }

  if (!data.contactValue.trim()) {
    errors.contactValue =
      data.preferredContact === "email"
        ? "ایمیل خود را وارد کنید."
        : "شماره تماس خود را وارد کنید.";
  } else if (data.preferredContact === "email") {
    if (!isValidEmail(data.contactValue)) {
      errors.contactValue = "قالب ایمیل صحیح نیست؛ مثال: name@example.com";
    }
  } else if (!isValidPhone(data.contactValue)) {
    errors.contactValue =
      "شماره تماس باید ۱۱ رقم و با صفر شروع شود؛ مثال: ۰۹۱۲۳۴۵۶۷۸۹";
  }

  if (!data.problemDescription.trim()) {
    errors.problemDescription =
      "شرح مشکل یا نیاز فعلی کسب‌وکار را بنویسید.";
  } else if (data.problemDescription.trim().length < MIN_DESCRIPTION_LENGTH) {
    errors.problemDescription = `توضیح باید حداقل ${MIN_DESCRIPTION_LENGTH} نویسه باشد.`;
  }

  if (!data.consent) {
    errors.consent = "برای ثبت درخواست، تأیید تماس ضروری است.";
  }

  return errors;
}
