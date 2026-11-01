"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Loader2, Palette, Smartphone, Sparkles, X } from "lucide-react";
import { formatPersianNumber } from "@/lib/format";
import { getDiagnosisConfig, toggleAsset } from "@/lib/request-diagnosis";
import { submitProjectInquiry } from "@/lib/submission";
import { normalizePhoneInput } from "@/lib/validation";
import type { SubmissionResult } from "@/lib/types";
import { CAMPAIGN_CAPACITY, CAMPAIGN_TITLE, SALON_INDUSTRY, giftLabels, salonProblems, salonServiceTypes } from "./salon-content";
import styles from "./salon.module.css";

type Phase = "intro" | "checkup" | "result" | "stage" | "services" | "assets" | "contact" | "done";

const config = getDiagnosisConfig(SALON_INDUSTRY);
const wizardPhases: Phase[] = ["stage", "services", "assets", "contact"];
const totalSteps = salonProblems.length + wizardPhases.length;

export function SalonApplication({ salonName, onSalonNameChange }: { salonName: string; onSalonNameChange: (value: string) => void }) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [problemIndex, setProblemIndex] = useState(0);
  const [problemAnswers, setProblemAnswers] = useState<Record<string, boolean>>({});
  const [stage, setStage] = useState("");
  const [serviceTypes, setServiceTypes] = useState<string[]>([]);
  const [assets, setAssets] = useState<string[]>([]);
  const [contact, setContact] = useState({ name: "", mobile: "", city: "", instagram: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const busy = useRef(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const yesProblems = salonProblems.filter((problem) => problemAnswers[problem.id]);
  const score = Math.round(((salonProblems.length - yesProblems.length) / salonProblems.length) * 100);
  const giftHits = (gift: "catalog" | "identity") => yesProblems.filter((problem) => problem.gift === gift).length;
  const stepNumber = phase === "checkup" ? problemIndex + 1 : phase === "result" ? salonProblems.length : salonProblems.length + wizardPhases.indexOf(phase) + 1;
  const showProgress = phase !== "intro" && phase !== "done";

  function go(next: Phase) {
    setErrors({});
    setPhase(next);
    requestAnimationFrame(() => cardRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
  }

  function answerProblem(value: boolean) {
    const problem = salonProblems[problemIndex];
    setProblemAnswers((current) => ({ ...current, [problem.id]: value }));
    if (problemIndex < salonProblems.length - 1) setProblemIndex(problemIndex + 1);
    else go("result");
  }

  function back() {
    if (phase === "checkup") {
      if (problemIndex > 0) setProblemIndex(problemIndex - 1);
      else go("intro");
      return;
    }
    if (phase === "result") {
      setProblemIndex(salonProblems.length - 1);
      go("checkup");
      return;
    }
    const index = wizardPhases.indexOf(phase);
    go(index > 0 ? wizardPhases[index - 1] : "result");
  }

  function next() {
    const index = wizardPhases.indexOf(phase);
    if (phase === "stage" && !stage) return setErrors({ step: "یکی از گزینه‌ها را انتخاب کنید." });
    if (phase === "services" && !serviceTypes.length) return setErrors({ step: "دست‌کم یک خدمت را انتخاب کنید." });
    if (phase === "assets" && !assets.length) return setErrors({ step: "یکی از گزینه‌ها را انتخاب کنید؛ اگر هیچ‌کدام را ندارید، «هیچ‌کدام» را بزنید." });
    go(wizardPhases[index + 1]);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    if (new FormData(event.currentTarget).get("website")) return;
    const mobile = normalizePhoneInput(contact.mobile);
    const nextErrors: Record<string, string> = {};
    if (contact.name.trim().length < 3) nextErrors.name = "نام خود را کامل بنویسید.";
    if (salonName.trim().length < 2) nextErrors.salon = "نام سالن را بنویسید.";
    if (!/^09\d{9}$/.test(mobile)) nextErrors.mobile = "شماره موبایل ۱۱ رقمی با ۰۹ وارد کنید.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const label = (ids: string[], choices: { id: string; label: string }[]) => choices.filter((choice) => ids.includes(choice.id)).map((choice) => choice.label).join("، ");
    const instagram = contact.instagram.trim().replace(/^@/, "");
    const city = contact.city.trim();
    busy.current = true;
    setPending(true);
    try {
      const response = await submitProjectInquiry({
        name: contact.name.trim(),
        contactValue: mobile,
        preferredContact: "phone",
        businessName: salonName.trim(),
        businessType: "سالن‌های زیبایی",
        consent: false,
        diagnosis: [
          `طرح: ${CAMPAIGN_TITLE}`,
          `نوع: ${label([stage], config.stages)}`,
          `خدمات سالن: ${serviceTypes.join("، ")}`,
          `دارایی‌های فعلی: ${label(assets, config.assets)}`,
          `چک‌آپ (نمره ${score} از ۱۰۰): ${yesProblems.map((problem) => problem.statement).join(" | ") || "مشکلی انتخاب نشد"}`,
          `شهر: ${city || "اعلام نشده"}${instagram ? ` | اینستاگرام: @${instagram}` : ""}`,
        ],
        needDescription: `درخواست شرکت در ${CAMPAIGN_TITLE} از صفحهٔ سالن‌های زیبایی.`,
      });
      setResult(response);
      if (response.ok) go("done");
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  const problem = salonProblems[problemIndex];

  return (
    <div ref={cardRef} className={styles.app}>
      {showProgress ? (
        <div className={styles.appTop}>
          <button type="button" onClick={back} className={styles.appBack} aria-label="مرحلهٔ قبل"><ArrowRight size={18} aria-hidden="true" /></button>
          <div className={styles.appProgress} role="progressbar" aria-valuemin={1} aria-valuemax={totalSteps} aria-valuenow={stepNumber} aria-label="پیشرفت ثبت درخواست">
            <i style={{ width: `${(stepNumber / totalSteps) * 100}%` }} />
          </div>
          <span className={styles.appCount}>{formatPersianNumber(stepNumber)}/{formatPersianNumber(totalSteps)}</span>
        </div>
      ) : null}

      <div key={phase === "checkup" ? `checkup-${problemIndex}` : phase} className={styles.appBody} aria-live="polite">
        {phase === "intro" ? (
          <div className={styles.appIntro}>
            <span className={styles.appIcon}><Sparkles size={26} aria-hidden="true" /></span>
            <h3>چک‌آپ ۶۰ ثانیه‌ای ویترین سالن</h3>
            <p>{formatPersianNumber(salonProblems.length)} جملهٔ کوتاه دربارهٔ سالن‌تان؛ فقط بگویید «آره» یا «نه». آخرش نمرهٔ ویترین سالن‌تان را می‌بینید و برای یکی از {formatPersianNumber(CAMPAIGN_CAPACITY)} جایگاه طرح رایگان ثبت‌نام می‌کنید.</p>
            <button type="button" className={styles.ctaPrimary} onClick={() => go("checkup")}>شروع چک‌آپ <ArrowLeft size={18} aria-hidden="true" /></button>
            <small>بدون نیاز به ثبت‌نام قبلی</small>
          </div>
        ) : null}

        {phase === "checkup" ? (
          <div className={styles.problemCard}>
            <span className={styles.problemTag}>{problem.gift === "catalog" ? <Smartphone size={14} aria-hidden="true" /> : <Palette size={14} aria-hidden="true" />} این جمله دربارهٔ سالن شما درست است؟</span>
            <p className={styles.problemStatement}>«{problem.statement}»</p>
            <div className={styles.answerRow}>
              <button type="button" className={styles.answerNo} onClick={() => answerProblem(false)}><X size={20} aria-hidden="true" /> نه</button>
              <button type="button" className={styles.answerYes} onClick={() => answerProblem(true)}><Check size={20} aria-hidden="true" /> آره، دقیقاً</button>
            </div>
          </div>
        ) : null}

        {phase === "result" ? (
          <div className={styles.result}>
            <div className={styles.scoreRing} style={{ "--score": `${score * 3.6}deg` } as React.CSSProperties}>
              <span><strong>{formatPersianNumber(score)}</strong><small>از ۱۰۰</small></span>
            </div>
            <h3>نمرهٔ ویترین سالن شما</h3>
            <p>{score >= 75 ? "ویترین سالن شما خوب است؛ با کاتالوگ و هویت هماهنگ، یک قدم حرفه‌ای‌تر می‌شود." : score >= 40 ? "سالن شما چند نقطهٔ ضعف جدی در دیده‌شدن دارد که مشتری را مردد می‌کند." : "کار شما احتمالاً خیلی بهتر از چیزی است که مشتری در نگاه اول می‌بیند."}</p>
            {yesProblems.length ? (
              <ul className={styles.resultList}>
                {yesProblems.map((item) => (
                  <li key={item.id}>
                    <strong>{item.statement}</strong>
                    <span>{item.insight}</span>
                    <em>{item.gift === "catalog" ? <Smartphone size={13} aria-hidden="true" /> : <Palette size={13} aria-hidden="true" />} راه‌حل: {giftLabels[item.gift]}</em>
                  </li>
                ))}
              </ul>
            ) : null}
            <div className={styles.giftHits}>
              <span><Smartphone size={16} aria-hidden="true" /> کاتالوگ دیجیتال: {formatPersianNumber(giftHits("catalog"))} مشکل</span>
              <span><Palette size={16} aria-hidden="true" /> هویت بصری: {formatPersianNumber(giftHits("identity"))} مشکل</span>
            </div>
            <button type="button" className={styles.ctaPrimary} onClick={() => go("stage")}>رزرو جایگاه رایگان برای سالن من <ArrowLeft size={18} aria-hidden="true" /></button>
            <small>فقط ۳ سؤال دیگر و اطلاعات تماس</small>
          </div>
        ) : null}

        {phase === "stage" ? (
          <WizardStep title={config.stageQuestion} error={errors.step}>
            <div className={styles.optionList}>
              {config.stages.map((item) => (
                <button key={item.id} type="button" aria-pressed={stage === item.id} className={`${styles.option} ${stage === item.id ? styles.optionOn : ""}`} onClick={() => { setStage(item.id); setErrors({}); }}>
                  <strong>{item.label}</strong><span>{item.hint}</span>
                </button>
              ))}
            </div>
            <button type="button" className={styles.ctaPrimary} onClick={next}>ادامه <ArrowLeft size={18} aria-hidden="true" /></button>
          </WizardStep>
        ) : null}

        {phase === "services" ? (
          <WizardStep title="سالن شما چه خدماتی دارد؟" hint="برای چیدن کاتالوگ لازم است؛ چند انتخاب مجاز است." error={errors.step}>
            <div className={styles.chips}>
              {salonServiceTypes.map((item) => (
                <button key={item} type="button" aria-pressed={serviceTypes.includes(item)} className={`${styles.chip} ${serviceTypes.includes(item) ? styles.optionOn : ""}`} onClick={() => { setServiceTypes((current) => current.includes(item) ? current.filter((value) => value !== item) : [...current, item]); setErrors({}); }}>
                  {serviceTypes.includes(item) ? <Check size={14} aria-hidden="true" /> : null}{item}
                </button>
              ))}
            </div>
            <button type="button" className={styles.ctaPrimary} onClick={next}>ادامه <ArrowLeft size={18} aria-hidden="true" /></button>
          </WizardStep>
        ) : null}

        {phase === "assets" ? (
          <WizardStep title={config.assetQuestion} hint="چند انتخاب مجاز است." error={errors.step}>
            <div className={styles.chips}>
              {config.assets.map((item) => (
                <button key={item.id} type="button" aria-pressed={assets.includes(item.id)} className={`${styles.chip} ${assets.includes(item.id) ? styles.optionOn : ""}`} onClick={() => { setAssets((current) => toggleAsset(current, item.id)); setErrors({}); }}>
                  {assets.includes(item.id) ? <Check size={14} aria-hidden="true" /> : null}{item.label}
                </button>
              ))}
            </div>
            <button type="button" className={styles.ctaPrimary} onClick={next}>ادامه <ArrowLeft size={18} aria-hidden="true" /></button>
          </WizardStep>
        ) : null}

        {phase === "contact" ? (
          <form onSubmit={submit} noValidate className={styles.contactForm}>
            <h3>آخرین قدم: جایگاه را به نام سالن‌تان ثبت کنید</h3>
            <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className={styles.honeypot} />
            {result && !result.ok ? <p role="alert" className={styles.formError}>{result.message}</p> : null}
            <div className={styles.fieldPair}>
              <Field id="campaign-name" label="نام و نام خانوادگی" error={errors.name}>
                <input id="campaign-name" autoComplete="name" maxLength={100} value={contact.name} onChange={(event) => setContact({ ...contact, name: event.target.value })} aria-invalid={Boolean(errors.name)} />
              </Field>
              <Field id="campaign-salon" label="نام سالن" error={errors.salon}>
                <input id="campaign-salon" autoComplete="organization" maxLength={120} value={salonName} onChange={(event) => onSalonNameChange(event.target.value)} aria-invalid={Boolean(errors.salon)} />
              </Field>
            </div>
            <Field id="campaign-mobile" label="شماره موبایل" error={errors.mobile}>
              <input id="campaign-mobile" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" placeholder="۰۹۱۲۳۴۵۶۷۸۹" maxLength={20} value={contact.mobile} onChange={(event) => setContact({ ...contact, mobile: event.target.value })} aria-invalid={Boolean(errors.mobile)} />
            </Field>
            <div className={styles.fieldRow}>
              <Field id="campaign-city" label="شهر" optional>
                <input id="campaign-city" autoComplete="address-level2" maxLength={60} value={contact.city} onChange={(event) => setContact({ ...contact, city: event.target.value })} />
              </Field>
              <Field id="campaign-instagram" label="آیدی پیج" optional>
                <input id="campaign-instagram" dir="ltr" placeholder="@salon" maxLength={60} value={contact.instagram} onChange={(event) => setContact({ ...contact, instagram: event.target.value })} />
              </Field>
            </div>
            <p className={styles.formHint}>آدرس پیج به ما کمک می‌کند درخواست شما را دقیق‌تر بررسی کنیم.</p>
            <button type="submit" className={styles.ctaPrimary} disabled={pending}>
              {pending ? <><Loader2 size={18} className={styles.spin} aria-hidden="true" /> در حال ثبت…</> : <>ثبت درخواست طرح رایگان <ArrowLeft size={18} aria-hidden="true" /></>}
            </button>
          </form>
        ) : null}

        {phase === "done" && result?.ok ? (
          <div className={styles.done} role="status">
            <CheckCircle2 size={48} aria-hidden="true" />
            <h3>درخواست «{salonName.trim()}» ثبت شد</h3>
            <p>درخواست‌ها را بررسی می‌کنیم و با سالن‌های منتخب تماس می‌گیریم. کد پیگیری شما:</p>
            <bdi className={styles.refCode}>{result.referenceId}</bdi>
            <small>اگر سؤالی داشتید، همین کد را هنگام تماس بگویید.</small>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function WizardStep({ title, hint, error, children }: { title: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div className={styles.wizardStep}>
      <h3>{title}</h3>
      {hint ? <p className={styles.formHint}>{hint}</p> : null}
      {error ? <p role="alert" className={styles.formError}>{error}</p> : null}
      {children}
    </div>
  );
}

function Field({ id, label, error, optional, children }: { id: string; label: string; error?: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}{optional ? <small> اختیاری</small> : null}</label>
      {children}
      {error ? <span role="alert">{error}</span> : null}
    </div>
  );
}
