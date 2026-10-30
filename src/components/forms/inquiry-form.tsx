"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ClipboardList,
  Loader2,
  Send,
  Sparkles,
  UserRound,
} from "lucide-react";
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
  Package,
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
import styles from "./inquiry-form.module.css";

interface InquiryFormProps {
  categories: ServiceCategory[];
  services: Service[];
  businessTypes: string[];
  initialServiceSlug?: string;
  initialSelectedServiceSlugs?: string[];
  initialCartPackages?: Pick<Package, "slug" | "title" | "includes">[];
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
  initialSelectedServiceSlugs = [],
  initialCartPackages = [],
  initialPackage,
}: InquiryFormProps) {
  const packageServiceSlugs = new Set(initialCartPackages.flatMap((pkg) => pkg.includes.flatMap((item) => item.serviceSlug ? [item.serviceSlug] : [])));
  const standaloneServiceSlugs = initialSelectedServiceSlugs.filter((slug) => !packageServiceSlugs.has(slug));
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
  const [step, setStep] = useState(0);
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
    setErrors({});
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
    setErrors({});
    const service = services.find((item) => item.slug === value);
    setForm((previous) => ({
      ...previous,
      serviceSlug: value,
      serviceCategory: service ? service.categorySlug : previous.serviceCategory,
    }));
  }

  function buildPayload(): ProjectInquiry {
    return {
      name: form.name,
      contactValue: form.contactValue,
      businessName: form.businessName || undefined,
      businessType: form.businessType || undefined,
      serviceCategorySlug: form.serviceCategory
        ? (form.serviceCategory as ServiceCategorySlug)
        : undefined,
      serviceSlug: form.serviceSlug || undefined,
      selectedServiceSlugs: initialSelectedServiceSlugs.length ? initialSelectedServiceSlugs : undefined,
      packageSlug:
        !form.serviceSlug ? initialPackage?.slug ?? (initialCartPackages.length === 1 ? initialCartPackages[0].slug : undefined) : undefined,
      needDescription: form.needDescription,
      budgetRange: form.budgetRange || undefined,
      timeline: form.timeline || undefined,
      preferredContact: form.preferredContact,
      consent: false,
    };
  }

  function goToNextStep() {
    if (step >= 2) return;
    const allErrors = validateInquiry(buildPayload());
    const stepErrors: FieldErrors<InquiryFieldName> = {};
    if (step === 0) {
      if (allErrors.name) stepErrors.name = allErrors.name;
      if (allErrors.contactValue) stepErrors.contactValue = allErrors.contactValue;
    }
    if (step === 1 && allErrors.needDescription) {
      stepErrors.needDescription = allErrors.needDescription;
    }
    setErrors(stepErrors);
    if (Object.keys(stepErrors).length > 0) {
      errorSummaryRef.current?.focus();
      return;
    }
    setStep((current) => current + 1);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    const payload = buildPayload();

    const nextErrors = validateInquiry(payload);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      errorSummaryRef.current?.focus();
      return;
    }

    setStatus("submitting");
    const packageSummary = initialCartPackages.map((pkg) => `بستهٔ ${pkg.title}:\n${pkg.includes.map((item) => `• ${item.title}`).join("\n")}`).join("\n\n");
    const submission = await submitProjectInquiry({
      ...payload,
      needDescription: packageSummary ? `${payload.needDescription}\n\nبسته‌های انتخاب‌شده از سبد خرید:\n${packageSummary}` : payload.needDescription,
    });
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
  const steps = [
    { title: "راه ارتباطی", shortTitle: "ارتباط", icon: UserRound },
    { title: "نیاز شما", shortTitle: "نیاز", icon: ClipboardList },
    { title: "جزئیات تکمیلی", shortTitle: "تکمیلی", icon: Sparkles },
  ];
  const CurrentStepIcon = steps[step].icon;

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="pointer-events-none fixed left-0 top-0 size-px overflow-hidden opacity-0 [clip-path:inset(50%)]" />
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

      <div className={cn(styles.progressPanel, "overflow-hidden rounded-xl bg-gradient-to-br from-blue-950 via-blue-900 to-blue-700 px-4 py-3 text-white shadow-md shadow-blue-950/10 sm:px-5")}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold text-blue-200">ثبت درخواست پروژه</p>
            <h2 className="mt-0.5 text-base font-extrabold sm:text-lg" aria-live="polite">{steps[step].title}</h2>
          </div>
          <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/10 text-blue-100">
            <CurrentStepIcon size={18} aria-hidden="true" />
          </span>
        </div>
        <div className="mt-2.5">
          <div className="mb-1.5 flex items-center justify-between text-[10px] text-blue-100">
            <span>مرحله {step + 1} از {steps.length}</span>
            <span>{steps[step].shortTitle}</span>
          </div>
          <div className="h-1 overflow-hidden rounded-full bg-white/20" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={step + 1} aria-label="میزان پیشرفت فرم">
            <div className="h-full rounded-full bg-sky-300 transition-[width] duration-500 ease-out" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
          </div>
          <ol className="mt-2 grid grid-cols-3 gap-2">
            {steps.map((item, index) => (
              <li key={item.shortTitle} className={cn("text-center text-[10px] transition-colors sm:text-[11px]", index <= step ? "font-semibold text-white" : "text-blue-200/70")}>
                <span className="inline-flex items-center gap-1">
                  <span className={cn("grid size-4 place-items-center rounded-full text-[9px]", index < step ? "bg-sky-300 text-blue-950" : index === step ? "bg-white text-blue-900" : "bg-white/15 text-blue-100")}>
                    {index < step ? <Check size={12} aria-hidden="true" /> : index + 1}
                  </span>
                  {item.shortTitle}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <section key={step} className={cn(styles.stepPanel, "rounded-2xl border border-blue-100 bg-white p-4 shadow-sm shadow-blue-950/[0.03] sm:p-6")} aria-labelledby="request-step-heading">
        <h3 id="request-step-heading" className="sr-only">{steps[step].title}</h3>
        {step === 0 ? (
          <div className="flex flex-col gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField id="request-name" label="نام و نام خانوادگی" required autoComplete="name" value={form.name} error={errors.name} onChange={(event) => update("name", event.target.value)} />
              <TextField id="request-contactValue" label={form.preferredContact === "email" ? "ایمیل" : "شماره تماس"} required dir={form.preferredContact === "email" ? "ltr" : "rtl"} inputMode={form.preferredContact === "email" ? "email" : "tel"} autoComplete={form.preferredContact === "email" ? "email" : "tel"} placeholder={form.preferredContact === "email" ? "name@example.com" : "۰۹۱۲۳۴۵۶۷۸۹"} value={form.contactValue} error={errors.contactValue} onChange={(event) => update("contactValue", event.target.value)} />
            </div>
            <RadioGroupField legend="روش تماس ترجیحی" name="preferred-contact" required options={contactMethodOptions} value={form.preferredContact} onChange={(value) => update("preferredContact", value as PreferredContactMethod)} />
            <p className="rounded-xl bg-blue-50 px-4 py-3 text-xs leading-6 text-blue-800">اطلاعات تماس فقط برای پیگیری همین درخواست استفاده می‌شود.</p>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="flex flex-col gap-5">
            {initialCartPackages.map((pkg) => (
              <section key={pkg.slug} className="rounded-xl border border-blue-200 bg-blue-50/60 p-4">
                <Link href={`/packages/${pkg.slug}`} className="font-bold text-primary">بستهٔ {pkg.title}</Link>
                <ul className="mt-3 grid gap-2 border-s-2 border-blue-200 ps-4 text-sm text-slate-600">
                  {pkg.includes.map((item, index) => <li key={`${pkg.slug}:${index}`}>{item.title}</li>)}
                </ul>
              </section>
            ))}
            {standaloneServiceSlugs.length > 0 ? (
              <section className="rounded-xl border border-blue-200 bg-gradient-to-l from-blue-50 to-white p-4" aria-labelledby="selected-services-heading">
                <h4 id="selected-services-heading" className="flex items-center gap-2 text-sm font-bold text-blue-950"><ClipboardList size={17} aria-hidden="true" />خدمات انتخاب‌شده از سبد خرید</h4>
                <ul className="mt-3 flex flex-wrap gap-2">{standaloneServiceSlugs.map((slug) => { const service = services.find((item) => item.slug === slug); return service ? <li key={slug} className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-sm font-medium text-blue-800">{service.title}</li> : null; })}</ul>
                <p className="mt-3 text-xs leading-6 text-blue-800">این خدمات همراه فرم برای بررسی و برآورد ثبت می‌شوند.</p>
              </section>
            ) : null}
            {initialPackage ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/40 bg-accent-soft/50 px-4 py-3.5"><p className="text-sm text-foreground"><span className="font-semibold">بسته انتخاب‌شده:</span> {initialPackage.title}</p><Link href={`/packages/${initialPackage.slug}`} className="text-xs font-semibold text-primary underline-offset-4 hover:underline">مشاهده جزئیات</Link></div>
            ) : initialService ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary-soft/60 px-4 py-3.5"><p className="text-sm text-foreground"><span className="font-semibold">خدمت انتخاب‌شده:</span> {initialService.title}</p><Link href={`/services/${initialService.slug}`} className="text-xs font-semibold text-primary underline-offset-4 hover:underline">مشاهده جزئیات</Link></div>
            ) : null}
            <TextAreaField id="request-needDescription" label="توضیح نیاز کسب‌وکار" required hint="وضعیت فعلی، هدف و هر محدودیتی که مهم است را در چند خط بنویسید." placeholder="مثال: فروشگاه ما سایت ندارد و مشتریان برای استعلام قیمت تماس می‌گیرند؛ می‌خواهیم فرم استعلام آنلاین داشته باشیم…" value={form.needDescription} error={errors.needDescription} onChange={(event) => update("needDescription", event.target.value)} />
            {!initialService && !initialPackage ? (
              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField id="request-category" label="حوزه خدمت" optional hint="اگر مطمئن نیستید، خالی بگذارید" placeholderOption="انتخاب نشده" options={categoryOptions} value={form.serviceCategory} onChange={(event) => handleCategoryChange(event.target.value)} />
                <SelectField id="request-service" label="خدمت مشخص" optional placeholderOption="انتخاب نشده" options={serviceOptions} value={form.serviceSlug} onChange={(event) => handleServiceChange(event.target.value)} />
              </div>
            ) : null}
          </div>
        ) : null}

        {step === 2 ? (
          <div className="flex flex-col gap-5">
            <p className="rounded-xl border border-sky-100 bg-sky-50/70 px-4 py-3 text-sm leading-7 text-slate-700">اگر این چند مورد را هم بگویید، کمکمان می‌کنید پیشنهاد دقیق‌تر و مناسب‌تری برایتان آماده کنیم.</p>
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField id="request-business-name" label="نام کسب‌وکار" optional autoComplete="organization" value={form.businessName} onChange={(event) => update("businessName", event.target.value)} />
              <SelectField id="request-business-type" label="نوع کسب‌وکار" optional hint="اگر مطمئن نیستید، خالی بگذارید" placeholderOption="انتخاب کنید" options={businessTypes.map((type) => ({ value: type, label: type }))} value={form.businessType} onChange={(event) => update("businessType", event.target.value)} />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <SelectField id="request-budget" label="بودجه تقریبی" optional placeholderOption="انتخاب نشده" options={budgetRanges.map((range) => ({ value: range, label: range }))} value={form.budgetRange} onChange={(event) => update("budgetRange", event.target.value)} />
              <SelectField id="request-timeline" label="زمان‌بندی مورد انتظار" optional placeholderOption="انتخاب نشده" options={timelineOptions.map((option) => ({ value: option, label: option }))} value={form.timeline} onChange={(event) => update("timeline", event.target.value)} />
            </div>
            <p className="text-xs leading-6 text-secondary-foreground">می‌توانید این موارد را خالی بگذارید و درخواست را ثبت کنید.</p>
          </div>
        ) : null}
      </section>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div dir="ltr" className="flex gap-2">
          {step < 2 ? <Button dir="rtl" type="button" size="lg" className="w-36 sm:w-40" onClick={goToNextStep}>ادامه<ArrowLeft className="size-4" aria-hidden="true" /></Button> : <Button dir="rtl" type="submit" size="lg" className="w-36 sm:w-40" disabled={status === "submitting"}>{status === "submitting" ? <><Loader2 className="size-4 animate-spin" aria-hidden="true" />در حال ثبت…</> : <><Send className="size-4" aria-hidden="true" />ثبت درخواست</>}</Button>}
          {step > 0 ? <Button dir="rtl" type="button" variant="secondary" className="w-36 sm:w-40" onClick={() => { setErrors({}); setStep((current) => current - 1); }}><ArrowRight className="size-4" aria-hidden="true" />مرحله قبل</Button> : null}
        </div>
      </div>
    </form>
  );
}
