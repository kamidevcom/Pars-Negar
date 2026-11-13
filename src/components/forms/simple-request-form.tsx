"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Loader2, MessageSquare, Send } from "lucide-react";
import {
  ContactPreferenceFields,
  DEFAULT_MESSAGE_CHANNEL,
  formatPreferredContactLabel,
} from "@/components/forms/contact-preference-fields";
import { SelectField, TextAreaField, TextField } from "@/components/forms/fields";
import { FormSuccessPanel } from "@/components/forms/form-success-panel";
import { Button } from "@/components/ui/button";
import { useNotify, withRequestNotify } from "@/components/ui/notify";
import { trackGenerateLead } from "@/lib/analytics";
import { submitConsultationRequest } from "@/lib/submission";
import type {
  ConsultationRequest,
  MessageChannel,
  PreferredContactMethod,
  ServiceCategory,
  SubmissionResult,
} from "@/lib/types";
import {
  validateConsultation,
  type ConsultationFieldName,
  type FieldErrors,
} from "@/lib/validation";

export type SimpleRequestVariant = "consultation" | "contact";

interface SimpleRequestFormProps {
  variant: SimpleRequestVariant;
  businessTypes?: string[];
  categories?: ServiceCategory[];
}

interface FormState {
  name: string;
  preferredContact: PreferredContactMethod;
  messageChannel: MessageChannel;
  contactValue: string;
  businessType: string;
  serviceCategory: string;
  description: string;
}

const copy = {
  consultation: {
    idPrefix: "consultation",
    busy: "در حال ارسال درخواست مشاوره…",
    successTitle: "درخواست مشاوره ثبت شد",
    errorTitle: "ثبت مشاوره ممکن نشد",
    successDescription:
      "توضیح شما بررسی می‌شود و برای جمع‌بندی نیاز و پیشنهاد مسیر مناسب با شما تماس می‌گیریم.",
    primaryAction: { label: "مشاهده حوزه‌های خدمت", href: "/services" },
    secondaryAction: { label: "آشنایی با فرایند همکاری", href: "/process" },
    submitLabel: "ثبت درخواست مشاوره",
    SubmitIcon: MessageSquare,
    descriptionLabel: "شرح مشکل یا نیاز فعلی",
    descriptionHint: "نگران استفاده از اصطلاحات فنی نباشید؛ وضعیت را همان‌طور که هست بنویسید.",
    descriptionPlaceholder:
      "مثال: سفارش‌های مشتریان از چند کانال می‌آید و در نهایت چند نفر باید همه را دستی هماهنگ کنند؛ می‌خواهیم بدانیم از کجا شروع کنیم…",
  },
  contact: {
    idPrefix: "contact",
    busy: "در حال ارسال پیام…",
    successTitle: "پیام شما ثبت شد",
    errorTitle: "ارسال پیام ممکن نشد",
    successDescription: "پیام شما بررسی می‌شود و از طریق روش انتخابی با شما تماس می‌گیریم.",
    primaryAction: { label: "مشاهده خدمات", href: "/services" },
    secondaryAction: { label: "ثبت درخواست پروژه", href: "/request" },
    submitLabel: "ارسال پیام",
    SubmitIcon: Send,
    descriptionLabel: "متن پیام",
    descriptionHint: undefined as string | undefined,
    descriptionPlaceholder: "سؤال، درخواست یا توضیح خود را بنویسید…",
  },
} as const;

function emptyState(): FormState {
  return {
    name: "",
    preferredContact: "phone",
    messageChannel: DEFAULT_MESSAGE_CHANNEL,
    contactValue: "",
    businessType: "",
    serviceCategory: "",
    description: "",
  };
}

export function SimpleRequestForm({
  variant,
  businessTypes = [],
  categories = [],
}: SimpleRequestFormProps) {
  const meta = copy[variant];
  const notify = useNotify();
  const [form, setForm] = useState<FormState>(emptyState);
  const [errors, setErrors] = useState<FieldErrors<ConsultationFieldName>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [submissionError, setSubmissionError] = useState("");
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  function clearFeedback() {
    setErrors({});
    setSubmissionError("");
  }

  function buildPayload(): ConsultationRequest {
    const categoryTitle = categories.find((category) => category.slug === form.serviceCategory)?.title;
    const businessType =
      variant === "contact"
        ? categoryTitle
          ? `تماس سایت — موضوع: ${categoryTitle}`
          : "تماس سایت"
        : form.businessType || undefined;

    return {
      name: form.name,
      contactValue: form.contactValue,
      businessType,
      problemDescription: form.description,
      preferredContact: form.preferredContact,
      messageChannel: form.preferredContact === "message" ? form.messageChannel : undefined,
      consent: false,
    };
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    const payload = buildPayload();
    const nextErrors = validateConsultation(payload);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      errorSummaryRef.current?.focus();
      return;
    }

    setStatus("submitting");
    const submission = await withRequestNotify(notify, () => submitConsultationRequest(payload), {
      busy: meta.busy,
      successTitle: meta.successTitle,
      errorTitle: meta.errorTitle,
    });
    if (!submission.ok) {
      setSubmissionError(submission.message);
      setStatus("idle");
      return;
    }
    trackGenerateLead({
      formType: "consultation",
      referenceId: submission.referenceId,
    });
    setResult(submission);
    setStatus("success");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (status === "success" && result) {
    return (
      <FormSuccessPanel
        title={meta.successTitle}
        description={meta.successDescription}
        referenceId={result.referenceId}
        details={[
          { label: "نام", value: form.name },
          {
            label: "روش تماس ترجیحی",
            value: formatPreferredContactLabel(form.preferredContact, form.messageChannel),
          },
        ]}
        note={result.message}
        primaryAction={meta.primaryAction}
        secondaryAction={meta.secondaryAction}
        onReset={() => {
          setForm(emptyState());
          setErrors({});
          setResult(null);
          setStatus("idle");
        }}
        resetLabel={variant === "contact" ? "ارسال پیام جدید" : undefined}
      />
    );
  }

  const errorList = Object.entries(errors) as [ConsultationFieldName, string][];
  const SubmitIcon = meta.SubmitIcon;

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <input
        name="website"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 size-px overflow-hidden opacity-0 [clip-path:inset(50%)]"
      />
      {submissionError ? (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft/60 p-4 text-sm text-danger">
          {submissionError}
        </p>
      ) : null}
      {errorList.length > 0 ? (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger-soft/60 p-4"
        >
          <p className="text-sm font-bold text-danger">چند مورد نیاز به اصلاح دارد:</p>
          <ul className="mt-2 list-inside list-disc text-sm leading-7 text-danger">
            {errorList.map(([field, message]) => (
              <li key={field}>
                <a
                  href={`#${meta.idPrefix}-${field === "problemDescription" && variant === "contact" ? "message" : field}`}
                  className="underline underline-offset-2"
                >
                  {message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id={`${meta.idPrefix}-name`}
          label="نام و نام خانوادگی"
          required
          autoComplete="name"
          value={form.name}
          error={errors.name}
          onChange={(event) => {
            setForm((previous) => ({ ...previous, name: event.target.value }));
            clearFeedback();
          }}
        />
        {variant === "consultation" ? (
          <SelectField
            id="consultation-business-type"
            label="نوع کسب‌وکار"
            optional
            hint="اگر مطمئن نیستید، خالی بگذارید"
            placeholderOption="انتخاب کنید"
            options={businessTypes.map((type) => ({ value: type, label: type }))}
            value={form.businessType}
            onChange={(event) => {
              setForm((previous) => ({ ...previous, businessType: event.target.value }));
              clearFeedback();
            }}
          />
        ) : (
          <SelectField
            id="contact-serviceCategory"
            label="موضوع تماس"
            optional
            placeholderOption="انتخاب نشده"
            options={categories.map((category) => ({
              value: category.slug,
              label: category.title,
            }))}
            value={form.serviceCategory}
            onChange={(event) => {
              setForm((previous) => ({ ...previous, serviceCategory: event.target.value }));
              clearFeedback();
            }}
          />
        )}
      </div>

      <ContactPreferenceFields
        idPrefix={meta.idPrefix}
        showName={false}
        name={form.name}
        contactValue={form.contactValue}
        preferredContact={form.preferredContact}
        messageChannel={form.messageChannel}
        errors={errors}
        onNameChange={() => undefined}
        onContactValueChange={(value) => {
          setForm((previous) => ({ ...previous, contactValue: value }));
          clearFeedback();
        }}
        onPreferredContactChange={(value) => {
          setForm((previous) => ({
            ...previous,
            preferredContact: value,
            messageChannel:
              value === "message"
                ? previous.messageChannel || DEFAULT_MESSAGE_CHANNEL
                : previous.messageChannel,
          }));
          clearFeedback();
        }}
        onMessageChannelChange={(value) => {
          setForm((previous) => ({ ...previous, messageChannel: value }));
          clearFeedback();
        }}
      />

      <TextAreaField
        id={variant === "contact" ? "contact-message" : "consultation-problemDescription"}
        label={meta.descriptionLabel}
        required
        hint={meta.descriptionHint}
        placeholder={meta.descriptionPlaceholder}
        value={form.description}
        error={errors.problemDescription}
        onChange={(event) => {
          setForm((previous) => ({ ...previous, description: event.target.value }));
          clearFeedback();
        }}
      />

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={status === "submitting"}>
          {status === "submitting" ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              {variant === "contact" ? "در حال ارسال…" : "در حال ثبت…"}
            </>
          ) : (
            <>
              <SubmitIcon className="size-4" aria-hidden="true" />
              {meta.submitLabel}
            </>
          )}
        </Button>
        {variant === "consultation" ? (
          <p className="text-xs leading-6 text-secondary-foreground">
            نیازی به انتخاب خدمت نیست؛ مسیر پیشنهادی بعد از بررسی نیاز ارائه می‌شود.
          </p>
        ) : (
          <p className="text-xs leading-6 text-secondary-foreground">
            برای درخواست پروژه با جزئیات بیشتر،{" "}
            <Link href="/request" className="font-semibold text-primary hover:underline">
              فرم ثبت درخواست
            </Link>{" "}
            را استفاده کنید.
          </p>
        )}
      </div>
    </form>
  );
}
