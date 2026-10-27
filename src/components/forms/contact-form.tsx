"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Loader2, Send } from "lucide-react";
import {
  CheckboxField,
  RadioGroupField,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/forms/fields";
import { FormSuccessPanel } from "@/components/forms/form-success-panel";
import { Button } from "@/components/ui/button";
import { preferredContactLabels } from "@/data/site-config";
import { submitConsultationRequest } from "@/lib/submission";
import type {
  ConsultationRequest,
  PreferredContactMethod,
  ServiceCategory,
  SubmissionResult,
} from "@/lib/types";
import {
  validateConsultation,
  type ConsultationFieldName,
  type FieldErrors,
} from "@/lib/validation";

interface ContactFormProps {
  categories: ServiceCategory[];
}

interface ContactFormState {
  name: string;
  preferredContact: PreferredContactMethod;
  contactValue: string;
  serviceCategory: string;
  message: string;
  consent: boolean;
}

const contactMethodOptions = [
  { value: "phone", label: preferredContactLabels.phone },
  { value: "message", label: preferredContactLabels.message },
  { value: "email", label: preferredContactLabels.email },
];

const emptyState: ContactFormState = {
  name: "",
  preferredContact: "phone",
  contactValue: "",
  serviceCategory: "",
  message: "",
  consent: false,
};

export function ContactForm({ categories }: ContactFormProps) {
  const [form, setForm] = useState<ContactFormState>(emptyState);
  const [errors, setErrors] = useState<FieldErrors<ConsultationFieldName>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [submissionError, setSubmissionError] = useState("");
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  function update<K extends keyof ContactFormState>(key: K, value: ContactFormState[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
    setSubmissionError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    const categoryTitle = categories.find(
      (category) => category.slug === form.serviceCategory,
    )?.title;

    const payload: ConsultationRequest = {
      name: form.name,
      contactValue: form.contactValue,
      businessType: categoryTitle
        ? `تماس سایت — موضوع: ${categoryTitle}`
        : "تماس سایت",
      problemDescription: form.message,
      preferredContact: form.preferredContact,
      consent: form.consent,
    };

    const nextErrors = validateConsultation(payload);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      errorSummaryRef.current?.focus();
      return;
    }

    setStatus("submitting");
    const submission = await submitConsultationRequest(payload);
    if (!submission.ok) {
      setSubmissionError(submission.message);
      setStatus("idle");
      return;
    }
    setResult(submission);
    setStatus("success");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (status === "success" && result) {
    return (
      <FormSuccessPanel
        title="پیام شما ثبت شد"
        description="پیام شما بررسی می‌شود و از طریق روش انتخابی با شما تماس می‌گیریم."
        referenceId={result.referenceId}
        details={[
          { label: "نام", value: form.name },
          {
            label: "روش تماس ترجیحی",
            value: preferredContactLabels[form.preferredContact],
          },
        ]}
        note={result.message}
        primaryAction={{ label: "مشاهده خدمات", href: "/services" }}
        secondaryAction={{ label: "ثبت درخواست پروژه", href: "/request" }}
        onReset={() => {
          setForm(emptyState);
          setErrors({});
          setResult(null);
          setStatus("idle");
        }}
        resetLabel="ارسال پیام جدید"
      />
    );
  }

  const errorList = Object.entries(errors) as [ConsultationFieldName, string][];

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[10000px] size-px opacity-0" />
      {submissionError ? <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft/60 p-4 text-sm text-danger">{submissionError}</p> : null}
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
                <a href={`#contact-${field}`} className="underline underline-offset-2">
                  {message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="contact-name"
          label="نام و نام خانوادگی"
          required
          autoComplete="name"
          value={form.name}
          error={errors.name}
          onChange={(event) => update("name", event.target.value)}
        />
        <SelectField
          id="contact-serviceCategory"
          label="موضوع تماس"
          hint="اختیاری"
          placeholderOption="انتخاب نشده"
          options={categories.map((category) => ({
            value: category.slug,
            label: category.title,
          }))}
          value={form.serviceCategory}
          onChange={(event) => update("serviceCategory", event.target.value)}
        />
      </div>

      <RadioGroupField
        legend="روش تماس ترجیحی"
        name="contact-preferred-contact"
        required
        options={contactMethodOptions}
        value={form.preferredContact}
        onChange={(value) =>
          update("preferredContact", value as PreferredContactMethod)
        }
      />

      <TextField
        id="contact-contactValue"
        label={form.preferredContact === "email" ? "ایمیل" : "شماره تماس"}
        required
        dir={form.preferredContact === "email" ? "ltr" : "rtl"}
        inputMode={form.preferredContact === "email" ? "email" : "tel"}
        autoComplete={form.preferredContact === "email" ? "email" : "tel"}
        placeholder={
          form.preferredContact === "email" ? "name@example.com" : "۰۹۱۲۳۴۵۶۷۸۹"
        }
        value={form.contactValue}
        error={errors.contactValue}
        onChange={(event) => update("contactValue", event.target.value)}
      />

      <TextAreaField
        id="contact-message"
        label="متن پیام"
        required
        placeholder="سؤال، درخواست یا توضیح خود را بنویسید…"
        value={form.message}
        error={errors.problemDescription}
        onChange={(event) => update("message", event.target.value)}
      />

      <CheckboxField
        id="contact-consent"
        required
        checked={form.consent}
        error={errors.consent}
        onChange={(checked) => update("consent", checked)}
        label={
          <>
            با تماس پارس نگار در پاسخ به این پیام موافقم و می‌دانم این نسخه
            نمایشی است.{" "}
            <Link href="/privacy" className="font-semibold text-primary hover:underline">
              حریم خصوصی
            </Link>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={status === "submitting"}>
          {status === "submitting" ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              در حال ارسال…
            </>
          ) : (
            <>
              <Send className="size-4" aria-hidden="true" />
              ارسال پیام
            </>
          )}
        </Button>
        <p className="text-xs leading-6 text-secondary-foreground">
          برای درخواست پروژه با جزئیات بیشتر،{" "}
          <Link href="/request" className="font-semibold text-primary hover:underline">
            فرم ثبت درخواست
          </Link>{" "}
          را استفاده کنید.
        </p>
      </div>
    </form>
  );
}
