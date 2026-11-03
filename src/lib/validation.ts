import { toEnglishDigits } from "@/lib/format";
import type {
  ConsultationRequest,
  MessageChannel,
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

export const messageChannels: { value: MessageChannel; label: string }[] = [
  { value: "sms", label: "پیامک" },
  { value: "telegram", label: "تلگرام" },
  { value: "whatsapp", label: "واتساپ" },
  { value: "eitaa", label: "ایتا" },
  { value: "bale", label: "بله" },
];

export function isMessageChannel(value: unknown): value is MessageChannel {
  return messageChannels.some((channel) => channel.value === value);
}

export type InquiryFieldName =
  | "name"
  | "contactValue"
  | "needDescription"
  | "messageChannel";

export function validateInquiryNeed(
  data: Pick<ProjectInquiry, "needDescription">,
): FieldErrors<"needDescription"> {
  const errors: FieldErrors<"needDescription"> = {};
  if (!data.needDescription.trim()) {
    errors.needDescription = "توضیح نیاز کسب‌وکار را بنویسید.";
  } else if (data.needDescription.trim().length < MIN_DESCRIPTION_LENGTH) {
    errors.needDescription = `توضیح باید حداقل ${MIN_DESCRIPTION_LENGTH} نویسه باشد تا بتوانیم درست بررسی کنیم.`;
  }
  return errors;
}

export function validateInquiryContact(
  data: Pick<ProjectInquiry, "name" | "contactValue" | "preferredContact" | "messageChannel">,
): FieldErrors<"name" | "contactValue" | "messageChannel"> {
  const errors: FieldErrors<"name" | "contactValue" | "messageChannel"> = {};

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

  if (data.preferredContact === "message" && !data.messageChannel) {
    errors.messageChannel = "پیام‌رسان ترجیحی را انتخاب کنید.";
  }

  return errors;
}

export function validateInquiry(
  data: ProjectInquiry,
): FieldErrors<InquiryFieldName> {
  return {
    ...validateInquiryNeed(data),
    ...validateInquiryContact(data),
  };
}

export type ConsultationFieldName =
  | "name"
  | "contactValue"
  | "problemDescription"
  | "messageChannel";

export function validateConsultation(
  data: ConsultationRequest,
): FieldErrors<ConsultationFieldName> {
  const contactErrors = validateInquiryContact(data);
  const errors: FieldErrors<ConsultationFieldName> = { ...contactErrors };

  if (!data.problemDescription.trim()) {
    errors.problemDescription =
      "شرح مشکل یا نیاز فعلی کسب‌وکار را بنویسید.";
  } else if (data.problemDescription.trim().length < MIN_DESCRIPTION_LENGTH) {
    errors.problemDescription = `توضیح باید حداقل ${MIN_DESCRIPTION_LENGTH} نویسه باشد.`;
  }

  return errors;
}
