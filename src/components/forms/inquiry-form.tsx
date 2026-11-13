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
  ContactPreferenceFields,
  DEFAULT_MESSAGE_CHANNEL,
  formatPreferredContactLabel,
} from "@/components/forms/contact-preference-fields";
import {
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/forms/fields";
import { FormSuccessPanel } from "@/components/forms/form-success-panel";
import { Button } from "@/components/ui/button";
import { useNotify, withRequestNotify } from "@/components/ui/notify";
import { budgetRanges, timelineOptions } from "@/data/site-config";
import { formatServicePrice } from "@/lib/format";
import {
  describeDiagnosis,
  getDiagnosisConfig,
  readDiagnosisParams,
  recommendServices,
  toggleAsset,
  toggleGoal,
  type DiagnosisAnswers,
  type DiagnosisChoice,
} from "@/lib/request-diagnosis";
import { trackGenerateLead } from "@/lib/analytics";
import { submitProjectInquiry } from "@/lib/submission";
import type {
  MessageChannel,
  PreferredContactMethod,
  Package,
  ProjectInquiry,
  Service,
  ServiceCategory,
  ServiceCategorySlug,
  SubmissionResult,
} from "@/lib/types";
import {
  MIN_DESCRIPTION_LENGTH,
  validateInquiryContact,
  validateInquiryNeed,
  type FieldErrors,
  type InquiryFieldName,
} from "@/lib/validation";
import { cn } from "@/lib/utils";
import styles from "./inquiry-form.module.css";

interface InquiryFormProps {
  categories: ServiceCategory[];
  services: Service[];
  businessTypes: string[];
  industryOptions?: { slug: string; title: string }[];
  initialBusinessType?: string;
  initialDiagnosisParams?: Record<string, string | undefined>;
  initialServiceSlug?: string;
  initialSelectedServiceSlugs?: string[];
  initialCartPackages?: Pick<Package, "slug" | "title" | "includes">[];
  initialPackage?: { slug: string; title: string };
}

interface InquiryFormState {
  name: string;
  preferredContact: PreferredContactMethod;
  messageChannel: MessageChannel;
  contactValue: string;
  businessName: string;
  businessType: string;
  serviceCategory: string;
  serviceSlug: string;
  needDescription: string;
  budgetRange: string;
  timeline: string;
}

type DiagnosisFieldName = "goals";

const STRUCTURED_NEED_NOTE = "شرح آزاد ثبت نشده است؛ نیاز بر اساس پاسخ‌های نیازسنجی و خدمات انتخاب‌شده بررسی شود.";

export function InquiryForm({
  categories,
  services,
  businessTypes,
  industryOptions = [],
  initialBusinessType,
  initialDiagnosisParams = {},
  initialServiceSlug,
  initialSelectedServiceSlugs = [],
  initialCartPackages = [],
  initialPackage,
}: InquiryFormProps) {
  const notify = useNotify();
  const packageServiceSlugs = new Set(initialCartPackages.flatMap((pkg) => pkg.includes.flatMap((item) => item.serviceSlug ? [item.serviceSlug] : [])));
  const standaloneServiceSlugs = initialSelectedServiceSlugs.filter((slug) => !packageServiceSlugs.has(slug));
  const initialService = initialServiceSlug
    ? services.find((service) => service.slug === initialServiceSlug)
    : undefined;
  const availableSlugs = useMemo(() => services.map((service) => service.slug), [services]);
  const hasInitialSelection = Boolean(initialService || initialPackage || initialCartPackages.length || initialSelectedServiceSlugs.length);
  const industrySlugFor = (businessType: string) => industryOptions.find((industry) => industry.title === businessType)?.slug;

  const initialConfig = getDiagnosisConfig(industrySlugFor(initialBusinessType ?? ""));
  const initialAnswers = readDiagnosisParams((key) => initialDiagnosisParams[key], initialConfig);
  const initialPicked = (() => {
    const picked = (initialDiagnosisParams.picked ?? "").split(",").filter((slug) => availableSlugs.includes(slug));
    return picked.length ? picked : recommendServices(initialConfig, initialAnswers, availableSlugs);
  })();

  const buildInitialState = (): InquiryFormState => ({
    name: "",
    preferredContact: "phone",
    messageChannel: DEFAULT_MESSAGE_CHANNEL,
    contactValue: "",
    businessName: "",
    businessType: initialBusinessType ?? "",
    serviceCategory: initialService?.categorySlug ?? "",
    serviceSlug: initialService?.slug ?? "",
    needDescription: "",
    budgetRange: "",
    timeline: "",
  });

  const [form, setForm] = useState<InquiryFormState>(buildInitialState);
  const [answers, setAnswers] = useState<DiagnosisAnswers>(initialAnswers);
  const [pickedServices, setPickedServices] = useState<string[]>(initialPicked);
  const [step, setStep] = useState(initialAnswers.goals.length ? 1 : 0);
  const [errors, setErrors] = useState<FieldErrors<InquiryFieldName | DiagnosisFieldName>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [submissionError, setSubmissionError] = useState("");
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const industrySlug = industrySlugFor(form.businessType);
  const config = getDiagnosisConfig(industrySlug);
  const recommended = recommendServices(config, answers, availableSlugs)
    .filter((slug) => !initialSelectedServiceSlugs.includes(slug));
  const finalServiceSlugs = [...new Set([...initialSelectedServiceSlugs, ...pickedServices])].slice(0, 30);
  const hasStructuredNeed = answers.goals.length > 0 || finalServiceSlugs.length > 0 || Boolean(initialPackage || initialService);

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

  function updateAnswers(next: DiagnosisAnswers, nextConfig = config) {
    setAnswers(next);
    setPickedServices(recommendServices(nextConfig, next, availableSlugs));
    setErrors({});
  }

  function changeBusinessType(value: string) {
    const nextConfig = getDiagnosisConfig(industrySlugFor(value));
    update("businessType", value);
    const valid = (choices: DiagnosisChoice[], ids: string[]) => ids.filter((id) => choices.some((choice) => choice.id === id));
    updateAnswers({
      stage: nextConfig.stages.some((choice) => choice.id === answers.stage) ? answers.stage : "",
      goals: valid(nextConfig.goals, answers.goals),
      assets: valid(nextConfig.assets, answers.assets),
    }, nextConfig);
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

  function buildNeedDescription() {
    const text = form.needDescription.trim();
    if (text.length >= MIN_DESCRIPTION_LENGTH || !hasStructuredNeed) return form.needDescription;
    return text ? `${text}\n(${STRUCTURED_NEED_NOTE})` : STRUCTURED_NEED_NOTE;
  }

  function buildPayload(): ProjectInquiry {
    const diagnosis = describeDiagnosis(config, answers);
    return {
      name: form.name,
      contactValue: form.contactValue,
      businessName: form.businessName || undefined,
      businessType: form.businessType || undefined,
      serviceCategorySlug: form.serviceCategory
        ? (form.serviceCategory as ServiceCategorySlug)
        : undefined,
      serviceSlug: form.serviceSlug || undefined,
      selectedServiceSlugs: finalServiceSlugs.length ? finalServiceSlugs : undefined,
      selectedPackageSlugs: initialCartPackages.length ? initialCartPackages.map((pkg) => pkg.slug) : undefined,
      packageSlug: !form.serviceSlug ? initialPackage?.slug : undefined,
      diagnosis: diagnosis.length ? diagnosis : undefined,
      needDescription: buildNeedDescription(),
      budgetRange: form.budgetRange || undefined,
      timeline: form.timeline || undefined,
      preferredContact: form.preferredContact,
      messageChannel: form.preferredContact === "message" ? form.messageChannel : undefined,
      consent: false,
    };
  }

  function focusErrors() {
    requestAnimationFrame(() => errorSummaryRef.current?.focus());
  }

  function goToNextStep() {
    if (step >= 2) return;
    const stepErrors: FieldErrors<InquiryFieldName | DiagnosisFieldName> = {};
    if (step === 0 && !answers.goals.length && !hasInitialSelection) {
      stepErrors.goals = "دست‌کم یک دغدغه یا هدف را انتخاب کنید.";
    }
    if (step === 1) {
      Object.assign(stepErrors, validateInquiryNeed({ needDescription: buildNeedDescription() }));
    }
    setErrors(stepErrors);
    if (Object.keys(stepErrors).length > 0) {
      focusErrors();
      return;
    }
    setErrors({});
    setStep((current) => current + 1);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;
    if (step < 2) {
      goToNextStep();
      return;
    }

    const payload = buildPayload();
    const contactErrors = validateInquiryContact(payload);
    const needErrors = validateInquiryNeed(payload);
    const nextErrors = { ...needErrors, ...contactErrors };
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      if (needErrors.needDescription && !contactErrors.name && !contactErrors.contactValue && !contactErrors.messageChannel) {
        setStep(1);
      }
      focusErrors();
      return;
    }

    setStatus("submitting");
    const submission = await withRequestNotify(notify, () => submitProjectInquiry(payload), {
      busy: "در حال ثبت درخواست پروژه…",
      successTitle: "درخواست شما ثبت شد",
      errorTitle: "ثبت درخواست ممکن نشد",
    });
    if (!submission.ok) {
      setSubmissionError(submission.message);
      setStatus("idle");
      return;
    }
    trackGenerateLead({
      formType: "order_request",
      referenceId: submission.referenceId,
    });
    setResult(submission);
    setStatus("success");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (status === "success" && result) {
    const selectedService = services.find((service) => service.slug === form.serviceSlug);
    const selectedCategory = categories.find(
      (category) => category.slug === form.serviceCategory,
    );
    const pickedTitles = services.filter((service) => finalServiceSlugs.includes(service.slug)).map((service) => service.title);
    return (
      <FormSuccessPanel
        title="درخواست شما ثبت شد"
        description="پاسخ‌های نیازسنجی و خدمات انتخابی شما به کارشناس رسید. برای هماهنگی مرحله بعد با شما تماس می‌گیریم."
        referenceId={result.referenceId}
        details={[
          { label: "نام", value: form.name },
          {
            label: "موضوع درخواست",
            value:
              selectedService?.title ??
              initialPackage?.title ??
              (pickedTitles.length ? pickedTitles.slice(0, 3).join("، ") : undefined) ??
              selectedCategory?.title ??
              "بررسی نیاز کسب‌وکار",
          },
          {
            label: "روش تماس ترجیحی",
            value: formatPreferredContactLabel(form.preferredContact, form.messageChannel),
          },
        ]}
        note={result.message}
        primaryAction={{ label: "مشاهده خدمات مرتبط", href: "/services" }}
        secondaryAction={{ label: "بازگشت به صفحه اصلی", href: "/" }}
        onReset={() => {
          setForm(buildInitialState());
          setAnswers(initialAnswers);
          setPickedServices(initialPicked);
          setStep(0);
          setErrors({});
          setResult(null);
          setStatus("idle");
        }}
      />
    );
  }

  const errorList = Object.entries(errors) as [InquiryFieldName | DiagnosisFieldName, string][];
  const steps = [
    { title: "نیازسنجی سریع", shortTitle: "نیازسنجی", icon: Sparkles },
    { title: "پیشنهاد و جزئیات", shortTitle: "پیشنهاد", icon: ClipboardList },
    { title: "ثبت و راه ارتباطی", shortTitle: "ثبت", icon: UserRound },
  ];
  const CurrentStepIcon = steps[step].icon;
  const pickedTotal = services
    .filter((service) => pickedServices.includes(service.slug) && service.priceAmount && service.priceType !== "quote")
    .reduce((sum, service) => sum + (service.priceAmount ?? 0), 0);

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
          <div className="flex flex-col gap-6">
            <p className="rounded-xl bg-blue-50 px-4 py-3 text-xs leading-6 text-blue-800">با چند کلیک بگویید کجای کار هستید؛ بر اساس پاسخ‌ها، خدمات مناسب را پیشنهاد می‌دهیم و کارشناس با دید روشن‌تری تماس می‌گیرد.</p>
            <ChoiceGroup
              id="request-businessType"
              legend="کسب‌وکار شما"
              choices={businessTypes.map((type) => ({ id: type, label: type }))}
              selected={form.businessType ? [form.businessType] : []}
              onToggle={(id) => changeBusinessType(form.businessType === id ? "" : id)}
            />
            <ChoiceGroup
              id="request-stage"
              legend={config.stageQuestion}
              choices={config.stages}
              selected={answers.stage ? [answers.stage] : []}
              onToggle={(id) => updateAnswers({ ...answers, stage: answers.stage === id ? "" : id })}
              variant="cards"
            />
            <ChoiceGroup
              id="request-goals"
              legend={config.goalQuestion}
              hint="می‌توانید چند مورد را انتخاب کنید."
              required={!hasInitialSelection}
              error={errors.goals}
              choices={config.goals}
              selected={answers.goals}
              onToggle={(id) => updateAnswers({ ...answers, goals: toggleGoal(answers.goals, id) })}
            />
            <ChoiceGroup
              id="request-assets"
              legend={config.assetQuestion}
              hint="آنچه دارید را پیشنهاد نمی‌کنیم."
              choices={config.assets}
              selected={answers.assets}
              onToggle={(id) => updateAnswers({ ...answers, assets: toggleAsset(answers.assets, id) })}
            />
          </div>
        ) : null}

        {step === 1 ? (
          <div className="flex flex-col gap-5">
            {recommended.length > 0 ? (
              <fieldset className="rounded-xl border border-blue-200 bg-gradient-to-l from-blue-50 to-white p-4">
                <legend className="sr-only">خدمات پیشنهادی بر اساس نیازسنجی</legend>
                <p className="flex items-center gap-2 text-sm font-bold text-blue-950"><Sparkles size={17} aria-hidden="true" />پیشنهاد ما بر اساس پاسخ‌های شما</p>
                <p className="mt-1 text-xs leading-6 text-blue-800">هر موردی را که لازم ندارید، بردارید.</p>
                <ul className="mt-3 grid gap-2">
                  {recommended.map((slug) => {
                    const service = services.find((item) => item.slug === slug);
                    if (!service) return null;
                    const checked = pickedServices.includes(slug);
                    return (
                      <li key={slug}>
                        <label className={cn("flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors", checked ? "border-blue-300 bg-white" : "border-slate-200 bg-slate-50 text-slate-500")}>
                          <input type="checkbox" className="size-4 shrink-0 accent-primary" checked={checked} onChange={() => setPickedServices((current) => checked ? current.filter((item) => item !== slug) : [...current, slug])} />
                          <span className="flex-1 font-semibold">{service.title}</span>
                          <span className="text-xs text-slate-500">{formatServicePrice(service)}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
                {pickedTotal > 0 ? <p className="mt-3 text-xs leading-6 text-blue-900">جمع تقریبی موارد انتخاب‌شده: <strong>{formatServicePrice({ priceType: "from", priceAmount: pickedTotal })}</strong>؛ برآورد نهایی پس از بررسی اعلام می‌شود.</p> : null}
              </fieldset>
            ) : answers.goals.length > 0 ? (
              <p className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 text-sm leading-7 text-blue-900">پاسخ‌های شما ثبت شد. کارشناس ما پس از گفت‌وگوی کوتاه، ترکیب مناسب خدمات را پیشنهاد می‌دهد.</p>
            ) : null}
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
            <TextAreaField
              id="request-needDescription"
              label={hasStructuredNeed ? "توضیح بیشتر" : "توضیح نیاز کسب‌وکار"}
              required={!hasStructuredNeed}
              optional={hasStructuredNeed}
              hint={hasStructuredNeed ? "اگر نکتهٔ خاصی هست (سلیقه، نمونهٔ مدنظر، محدودیت زمانی) بنویسید؛ وگرنه همین پاسخ‌ها کافی است." : "وضعیت فعلی، هدف و هر محدودیتی که مهم است را در چند خط بنویسید."}
              placeholder="مثال: سالن ما تازه افتتاح شده و هنوز لوگو نداریم؛ رنگ‌های روشن و مینیمال را دوست داریم…"
              value={form.needDescription}
              error={errors.needDescription}
              onChange={(event) => update("needDescription", event.target.value)}
            />
            {!initialService && !initialPackage && !finalServiceSlugs.length && !answers.goals.length ? (
              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField id="request-category" label="حوزه خدمت" optional hint="اگر مطمئن نیستید، خالی بگذارید" placeholderOption="انتخاب نشده" options={categoryOptions} value={form.serviceCategory} onChange={(event) => handleCategoryChange(event.target.value)} />
                <SelectField id="request-service" label="خدمت مشخص" optional placeholderOption="انتخاب نشده" options={serviceOptions} value={form.serviceSlug} onChange={(event) => handleServiceChange(event.target.value)} />
              </div>
            ) : null}
            <div className="grid gap-5 sm:grid-cols-2">
              <SelectField id="request-budget" label="بودجه تقریبی" optional placeholderOption="انتخاب نشده" options={budgetRanges.map((range) => ({ value: range, label: range }))} value={form.budgetRange} onChange={(event) => update("budgetRange", event.target.value)} />
              <SelectField id="request-timeline" label="زمان‌بندی مورد انتظار" optional placeholderOption="انتخاب نشده" options={timelineOptions.map((option) => ({ value: option, label: option }))} value={form.timeline} onChange={(event) => update("timeline", event.target.value)} />
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="flex flex-col gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField id="request-name" label="نام و نام خانوادگی" required autoComplete="name" value={form.name} error={errors.name} onChange={(event) => update("name", event.target.value)} />
              <TextField id="request-contactValue" label="شماره تماس" required dir="rtl" inputMode="tel" autoComplete="tel" placeholder="۰۹۱۲۳۴۵۶۷۸۹" value={form.contactValue} error={errors.contactValue} onChange={(event) => update("contactValue", event.target.value)} />
            </div>
            <TextField id="request-business-name" label={industrySlug === "beauty-salons" ? "نام سالن" : "نام کسب‌وکار"} optional autoComplete="organization" value={form.businessName} onChange={(event) => update("businessName", event.target.value)} />
            <ContactPreferenceFields
              idPrefix="request"
              showName={false}
              showContactValue={false}
              name={form.name}
              contactValue={form.contactValue}
              preferredContact={form.preferredContact}
              messageChannel={form.messageChannel}
              errors={errors}
              onNameChange={() => undefined}
              onContactValueChange={() => undefined}
              onPreferredContactChange={(value) => {
                setForm((previous) => ({
                  ...previous,
                  preferredContact: value,
                  messageChannel: value === "message"
                    ? previous.messageChannel || DEFAULT_MESSAGE_CHANNEL
                    : previous.messageChannel,
                }));
                setErrors({});
                setSubmissionError("");
              }}
              onMessageChannelChange={(value) => update("messageChannel", value)}
            />
            <p className="rounded-xl bg-blue-50 px-4 py-3 text-xs leading-6 text-blue-800">مشاورهٔ اولیه رایگان است و ثبت درخواست هیچ تعهدی ایجاد نمی‌کند. اطلاعات تماس فقط برای پیگیری همین درخواست استفاده می‌شود.</p>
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

function ChoiceGroup({
  id,
  legend,
  hint,
  error,
  required,
  choices,
  selected,
  onToggle,
  variant = "chips",
}: {
  id: string;
  legend: string;
  hint?: string;
  error?: string;
  required?: boolean;
  choices: DiagnosisChoice[];
  selected: string[];
  onToggle: (id: string) => void;
  variant?: "chips" | "cards";
}) {
  return (
    <fieldset id={id} tabIndex={-1} aria-describedby={error ? `${id}-error` : undefined} className="outline-none">
      <legend className="text-sm font-semibold text-foreground">
        {legend}
        {required ? <span className="ms-1 text-danger" aria-hidden="true">*</span> : null}
        {hint ? <span className="ms-2 text-xs font-medium text-secondary-foreground">{hint}</span> : null}
      </legend>
      <div className={cn("mt-2.5", variant === "cards" ? "grid gap-2 sm:grid-cols-3" : "flex flex-wrap gap-2")}>
        {choices.map((choice) => {
          const active = selected.includes(choice.id);
          return (
            <button
              key={choice.id}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(choice.id)}
              className={cn(
                "rounded-xl border text-start transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
                variant === "cards" ? "flex flex-col gap-1 p-3" : "inline-flex items-center gap-1.5 px-3.5 py-2 text-sm",
                active
                  ? "border-primary bg-primary-soft font-semibold text-primary shadow-sm"
                  : "border-border-strong bg-white text-secondary-foreground hover:border-primary/50",
              )}
            >
              <span className={cn("inline-flex items-center gap-1.5", variant === "cards" && "text-sm font-bold text-foreground")}>
                {active ? <Check className="size-3.5 shrink-0 text-primary" aria-hidden="true" /> : null}
                {choice.label}
              </span>
              {variant === "cards" && choice.hint ? <span className="text-xs font-normal leading-5 text-secondary-foreground">{choice.hint}</span> : null}
            </button>
          );
        })}
      </div>
      {error ? <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium leading-6 text-danger">{error}</p> : null}
    </fieldset>
  );
}
