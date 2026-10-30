"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ChevronDown, Loader2, Send } from "lucide-react";
import {
  RadioGroupField,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/forms/fields";
import { FormSuccessPanel } from "@/components/forms/form-success-panel";
import { Button } from "@/components/ui/button";
import {
  budgetRanges,
  preferredContactLabels,
  timelineOptions,
} from "@/data/site-config";
import { submitProjectInquiry } from "@/lib/submission";
import type {
  PreferredContactMethod,
  ProjectInquiry,
  Service,
  ServiceCategory,
  ServiceCategorySlug,
  SubmissionResult,
} from "@/lib/types";
import {
  validateInquiry,
  type FieldErrors,
  type InquiryFieldName,
} from "@/lib/validation";
import { cn } from "@/lib/utils";

interface InquiryFormProps {
  categories: ServiceCategory[];
  services: Service[];
  businessTypes: string[];
  initialServiceSlug?: string;
  initialPackage?: { slug: string; title: string };
}

interface InquiryFormState {
  name: string;
  preferredContact: PreferredContactMethod;
  contactValue: string;
  businessName: string;
  businessType: string;
  serviceCategory: string;
  serviceSlug: string;
  needDescription: string;
  budgetRange: string;
  timeline: string;
}

const contactMethodOptions = [
  { value: "phone", label: preferredContactLabels.phone },
  { value: "message", label: preferredContactLabels.message },
  { value: "email", label: preferredContactLabels.email },
];

export function InquiryForm({
  categories,
  services,
  businessTypes,
  initialServiceSlug,
  initialPackage,
}: InquiryFormProps) {
  const initialService = initialServiceSlug
    ? services.find((service) => service.slug === initialServiceSlug)
    : undefined;

  const buildInitialState = (): InquiryFormState => ({
    name: "",
    preferredContact: "phone",
    contactValue: "",
    businessName: "",
    businessType: "",
    serviceCategory: initialService?.categorySlug ?? "",
    serviceSlug: initialService?.slug ?? "",
    needDescription: "",
    budgetRange: "",
    timeline: "",
  });

  const [form, setForm] = useState<InquiryFormState>(buildInitialState);
  const [errors, setErrors] = useState<FieldErrors<InquiryFieldName>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [submissionError, setSubmissionError] = useState("");
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const serviceOptions = useMemo(() => {
    const pool = form.serviceCategory
      ? services.filter((service) => service.categorySlug === form.serviceCategory)
      : services;
    return pool.map((service) => ({ value: service.slug, label: service.title }));
  }, [form.serviceCategory, services]);

  const categoryOptions = categories.map((category) => ({
    value: category.slug,
    label: category.title,
  }));

  function update<K extends keyof InquiryFormState>(key: K, value: InquiryFormState[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
    setSubmissionError("");
  }

  function handleCategoryChange(value: string) {
    setSubmissionError("");
    setForm((previous) => {
      const serviceStillValid = previous.serviceSlug
        ? services.some(
            (service) =>
              service.slug === previous.serviceSlug &&
              (!value || service.categorySlug === value),
          )
        : true;
      return {
        ...previous,
        serviceCategory: value,
        serviceSlug: serviceStillValid ? previous.serviceSlug : "",
      };
    });
  }

  function handleServiceChange(value: string) {
    setSubmissionError("");
    const service = services.find((item) => item.slug === value);
    setForm((previous) => ({
      ...previous,
      serviceSlug: value,
      serviceCategory: service ? service.categorySlug : previous.serviceCategory,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    const payload: ProjectInquiry = {
      name: form.name,
      contactValue: form.contactValue,
      businessName: form.businessName || undefined,
      businessType: form.businessType || undefined,
      serviceCategorySlug: form.serviceCategory
        ? (form.serviceCategory as ServiceCategorySlug)
        : undefined,
      serviceSlug: form.serviceSlug || undefined,
      packageSlug:
        !form.serviceSlug && initialPackage ? initialPackage.slug : undefined,
      needDescription: form.needDescription,
      budgetRange: form.budgetRange || undefined,
      timeline: form.timeline || undefined,
      preferredContact: form.preferredContact,
      consent: false,
    };

    const nextErrors = validateInquiry(payload);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      errorSummaryRef.current?.focus();
      return;
    }

    setStatus("submitting");
    const submission = await submitProjectInquiry(payload);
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
    const selectedService = services.find((service) => service.slug === form.serviceSlug);
    const selectedCategory = categories.find(
      (category) => category.slug === form.serviceCategory,
    );
    return (
      <FormSuccessPanel
        title="درخواست شما ثبت شد"
        description="بر اساس اطلاعات ثبت‌شده، درخواست شما بررسی و برای هماهنگی مرحله بعد با شما تماس گرفته می‌شود."
        referenceId={result.referenceId}
        details={[
          { label: "نام", value: form.name },
          {
            label: "موضوع درخواست",
            value:
              selectedService?.title ??
              initialPackage?.title ??
              selectedCategory?.title ??
              "بررسی نیاز کسب‌وکار",
          },
          {
            label: "روش تماس ترجیحی",
            value: preferredContactLabels[form.preferredContact],
          },
        ]}
        note={result.message}
        primaryAction={{ label: "مشاهده خدمات مرتبط", href: "/services" }}
        secondaryAction={{ label: "بازگشت به صفحه اصلی", href: "/" }}
        onReset={() => {
          setForm(buildInitialState());
          setErrors({});
          setResult(null);
          setStatus("idle");
        }}
      />
    );
  }

  const errorList = Object.entries(errors) as [InquiryFieldName, string][];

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
          <p className="text-sm font-bold text-danger">
            چند مورد نیاز به اصلاح دارد:
          </p>
          <ul className="mt-2 list-inside list-disc text-sm leading-7 text-danger">
            {errorList.map(([field, message]) => (
              <li key={field}>
                <a href={`#request-${field}`} className="underline underline-offset-2">
                  {message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <TextField
        id="request-name"
        label="نام و نام خانوادگی"
        required
        autoComplete="name"
        value={form.name}
        error={errors.name}
        onChange={(event) => update("name", event.target.value)}
      />

      <RadioGroupField
        legend="روش تماس ترجیحی"
        name="preferred-contact"
        required
        options={contactMethodOptions}
        value={form.preferredContact}
        onChange={(value) => {
          update("preferredContact", value as PreferredContactMethod);
          if (value === "email" && errors.contactValue && form.contactValue) {
            setErrors((previous) => ({ ...previous, contactValue: undefined }));
          }
        }}
      />

      <TextField
        id="request-contactValue"
        label={form.preferredContact === "email" ? "ایمیل" : "شماره تماس"}
        required
        dir={form.preferredContact === "email" ? "ltr" : "rtl"}
        inputMode={form.preferredContact === "email" ? "email" : "tel"}
        autoComplete={form.preferredContact === "email" ? "email" : "tel"}
        placeholder={form.preferredContact === "email" ? "name@example.com" : "۰۹۱۲۳۴۵۶۷۸۹"}
        value={form.contactValue}
        error={errors.contactValue}
        onChange={(event) => update("contactValue", event.target.value)}
      />

      {initialPackage ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/40 bg-accent-soft/50 px-4 py-3.5">
          <p className="text-sm text-foreground">
            <span className="font-semibold">بسته انتخاب‌شده:</span>{" "}
            {initialPackage.title}
          </p>
          <Link href={`/packages/${initialPackage.slug}`} className="text-xs font-semibold text-primary underline-offset-4 hover:underline">
            مشاهده جزئیات
          </Link>
        </div>
      ) : initialService ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary-soft/60 px-4 py-3.5">
          <p className="text-sm text-foreground">
            <span className="font-semibold">خدمت انتخاب‌شده:</span>{" "}
            {initialService.title}
          </p>
          <Link href={`/services/${initialService.slug}`} className="text-xs font-semibold text-primary underline-offset-4 hover:underline">
            مشاهده جزئیات
          </Link>
        </div>
      ) : null}

      <TextAreaField
        id="request-needDescription"
        label="توضیح نیاز کسب‌وکار"
        required
        hint="وضعیت فعلی، هدف و هر محدودیتی که مهم است را در چند خط بنویسید."
        placeholder="مثال: فروشگاه ما سایت ندارد و مشتریان برای استعلام قیمت تماس می‌گیرند؛ می‌خواهیم فرم استعلام آنلاین داشته باشیم…"
        value={form.needDescription}
        error={errors.needDescription}
        onChange={(event) => update("needDescription", event.target.value)}
      />

      <details className="group rounded-xl border border-border bg-muted/30 p-4 open:bg-white sm:p-5">
        <summary className="cursor-pointer list-none rounded-lg text-sm font-bold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary [&::-webkit-details-marker]:hidden">
          <span className="mb-3 block text-sm font-normal leading-7 text-secondary-foreground">
            اگر این چند مورد را هم بگویید، کمکمان می‌کنید پیشنهاد دقیق‌تر و مناسب‌تری برایتان آماده کنیم.
          </span>
          <span className="flex items-center justify-between gap-4">
            <span>اطلاعات تکمیلی (اختیاری)</span>
            <span className="flex shrink-0 items-center gap-2 text-xs font-medium text-secondary-foreground">
              نمایش فیلدها
              <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
            </span>
          </span>
        </summary>
        <div className="mt-5 flex flex-col gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              id="request-business-name"
              label="نام کسب‌وکار"
              autoComplete="organization"
              value={form.businessName}
              onChange={(event) => update("businessName", event.target.value)}
            />
            <SelectField
              id="request-business-type"
              label="نوع کسب‌وکار"
              placeholderOption="انتخاب کنید"
              options={businessTypes.map((type) => ({ value: type, label: type }))}
              value={form.businessType}
              onChange={(event) => update("businessType", event.target.value)}
            />
          </div>
          {!initialService && !initialPackage ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <SelectField
                id="request-category"
                label="حوزه خدمت"
                hint="اگر مطمئن نیستید، خالی بگذارید"
                placeholderOption="انتخاب نشده"
                options={categoryOptions}
                value={form.serviceCategory}
                onChange={(event) => handleCategoryChange(event.target.value)}
              />
              <SelectField
                id="request-service"
                label="خدمت مشخص"
                hint="اختیاری"
                placeholderOption="انتخاب نشده"
                options={serviceOptions}
                value={form.serviceSlug}
                onChange={(event) => handleServiceChange(event.target.value)}
              />
            </div>
          ) : null}
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectField
              id="request-budget"
              label="بودجه تقریبی"
              placeholderOption="انتخاب نشده"
              options={budgetRanges.map((range) => ({ value: range, label: range }))}
              value={form.budgetRange}
              onChange={(event) => update("budgetRange", event.target.value)}
            />
            <SelectField
              id="request-timeline"
              label="زمان‌بندی مورد انتظار"
              placeholderOption="انتخاب نشده"
              options={timelineOptions.map((option) => ({ value: option, label: option }))}
              value={form.timeline}
              onChange={(event) => update("timeline", event.target.value)}
            />
          </div>
        </div>
      </details>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={status === "submitting"}>
          {status === "submitting" ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              در حال ثبت…
            </>
          ) : (
            <>
              <Send className="size-4" aria-hidden="true" />
              ثبت درخواست
            </>
          )}
        </Button>
        <p className={cn("text-xs leading-6 text-secondary-foreground")}>
          پس از ثبت، شماره پیگیری نمایش داده می‌شود. پاسخ‌گویی معمولاً طی روزهای
          کاری انجام می‌شود.
        </p>
      </div>
    </form>
  );
}
