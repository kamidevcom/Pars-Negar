"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Loader2, MessageSquare } from "lucide-react";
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
  SubmissionResult,
} from "@/lib/types";
import {
  validateConsultation,
  type ConsultationFieldName,
  type FieldErrors,
} from "@/lib/validation";

interface ConsultationFormProps {
  businessTypes: string[];
}

interface ConsultationFormState {
  name: string;
  preferredContact: PreferredContactMethod;
  contactValue: string;
  businessType: string;
  problemDescription: string;
  consent: boolean;
}

const contactMethodOptions = [
  { value: "phone", label: preferredContactLabels.phone },
  { value: "message", label: preferredContactLabels.message },
  { value: "email", label: preferredContactLabels.email },
];

const emptyState: ConsultationFormState = {
  name: "",
  preferredContact: "phone",
  contactValue: "",
  businessType: "",
  problemDescription: "",
  consent: false,
};

export function ConsultationForm({ businessTypes }: ConsultationFormProps) {
  const [form, setForm] = useState<ConsultationFormState>(emptyState);
  const [errors, setErrors] = useState<FieldErrors<ConsultationFieldName>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [submissionError, setSubmissionError] = useState("");
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  function update<K extends keyof ConsultationFormState>(
    key: K,
    value: ConsultationFormState[K],
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
    setSubmissionError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    const payload: ConsultationRequest = {
      name: form.name,
      contactValue: form.contactValue,
      businessType: form.businessType || undefined,
      problemDescription: form.problemDescription,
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
        title="درخواست مشاوره ثبت شد"
        description="توضیح شما بررسی می‌شود و برای جمع‌بندی نیاز و پیشنهاد مسیر مناسب با شما تماس می‌گیریم."
        referenceId={result.referenceId}
        details={[
          { label: "نام", value: form.name },
          {
            label: "روش تماس ترجیحی",
            value: preferredContactLabels[form.preferredContact],
          },
        ]}
        note={result.message}
        primaryAction={{ label: "مشاهده حوزه‌های خدمت", href: "/services" }}
        secondaryAction={{ label: "آشنایی با فرایند همکاری", href: "/process" }}
        onReset={() => {
          setForm(emptyState);
          setErrors({});
          setResult(null);
          setStatus("idle");
        }}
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
                <a href={`#consultation-${field}`} className="underline underline-offset-2">
                  {message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="consultation-name"
          label="نام و نام خانوادگی"
          required
          autoComplete="name"
          value={form.name}
          error={errors.name}
          onChange={(event) => update("name", event.target.value)}
        />
        <SelectField
          id="consultation-business-type"
          label="نوع کسب‌وکار"
          hint="اختیاری"
          placeholderOption="انتخاب کنید"
          options={businessTypes.map((type) => ({ value: type, label: type }))}
          value={form.businessType}
          onChange={(event) => update("businessType", event.target.value)}
        />
      </div>

      <RadioGroupField
        legend="روش تماس ترجیحی"
        name="consultation-preferred-contact"
        required
        options={contactMethodOptions}
        value={form.preferredContact}
        onChange={(value) =>
          update("preferredContact", value as PreferredContactMethod)
        }
      />

      <TextField
        id="consultation-contactValue"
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
        id="consultation-problemDescription"
        label="شرح مشکل یا نیاز فعلی"
        required
        hint="نگران استفاده از اصطلاحات فنی نباشید؛ وضعیت را همان‌طور که هست بنویسید."
        placeholder="مثال: سفارش‌های مشتریان از چند کانال می‌آید و در نهایت چند نفر باید همه را دستی هماهنگ کنند؛ می‌خواهیم بدانیم از کجا شروع کنیم…"
        value={form.problemDescription}
        error={errors.problemDescription}
        onChange={(event) => update("problemDescription", event.target.value)}
      />

      <CheckboxField
        id="consultation-consent"
        required
        checked={form.consent}
        error={errors.consent}
        onChange={(checked) => update("consent", checked)}
        label={
          <>
            با تماس کارشناسان پارس نگار برای بررسی این درخواست موافقم و می‌دانم
            این نسخه نمایشی است.{" "}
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
              در حال ثبت…
            </>
          ) : (
            <>
              <MessageSquare className="size-4" aria-hidden="true" />
              ثبت درخواست مشاوره
            </>
          )}
        </Button>
        <p className="text-xs leading-6 text-secondary-foreground">
          نیازی به انتخاب خدمت نیست؛ مسیر پیشنهادی بعد از بررسی نیاز ارائه می‌شود.
        </p>
      </div>
    </form>
  );
}
