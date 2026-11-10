"use client";

import { useMemo, useState, type CSSProperties } from "react";
import {
  CalendarPlus2,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  UserRound,
} from "lucide-react";
import {
  businessTypes,
  type DemoBusinessId,
} from "./appointment-content";
import styles from "./appointment.module.css";
import { formatPersianNumber, toPersianDigits } from "@/lib/format";

interface ReservationItem {
  id: string;
  customer: string;
  service: string;
  staff: string;
  when: string;
  status: "confirmed" | "pending" | "new";
}

type StepKey = "service" | "staff" | "extra" | "day" | "slot" | "confirm";

interface StepDef {
  key: StepKey;
  label: string;
}

interface MonthDay {
  id: string;
  day: number;
  weekdayIndex: number;
  weekday: string;
  label: string;
  closed: boolean;
}

const WEEKDAY_SHORT = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
const WEEKDAY_FULL = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
const MONTH_NAME = "آبان";
const MONTH_DAYS = 30;
/** آبان در این دمو از شنبه شروع می‌شود */
const MONTH_START_WEEKDAY = 0;

const WORKING_SLOTS = [
  "۰۹:۰۰",
  "۰۹:۳۰",
  "۱۰:۰۰",
  "۱۰:۳۰",
  "۱۱:۰۰",
  "۱۱:۳۰",
  "۱۲:۰۰",
  "۱۲:۳۰",
  "۱۳:۰۰",
  "۱۳:۳۰",
  "۱۴:۰۰",
  "۱۴:۳۰",
  "۱۵:۰۰",
  "۱۵:۳۰",
  "۱۶:۰۰",
  "۱۶:۳۰",
  "۱۷:۰۰",
  "۱۷:۳۰",
  "۱۸:۰۰",
  "۱۸:۳۰",
  "۱۹:۰۰",
  "۱۹:۳۰",
  "۲۰:۰۰",
];

const monthDays: MonthDay[] = Array.from({ length: MONTH_DAYS }, (_, index) => {
  const day = index + 1;
  const weekdayIndex = (MONTH_START_WEEKDAY + index) % 7;
  return {
    id: `d-${day}`,
    day,
    weekdayIndex,
    weekday: WEEKDAY_FULL[weekdayIndex],
    label: `${toPersianDigits(day)} ${MONTH_NAME}`,
    closed: weekdayIndex === 6,
  };
});

function bookedSlotsForDay(dayId: string): string[] {
  const day = Number(dayId.replace("d-", ""));
  if (!Number.isFinite(day)) return [];
  const picks = [
    WORKING_SLOTS[(day * 3) % WORKING_SLOTS.length],
    WORKING_SLOTS[(day * 5 + 2) % WORKING_SLOTS.length],
    WORKING_SLOTS[(day * 7 + 4) % WORKING_SLOTS.length],
  ];
  return Array.from(new Set(picks)).slice(0, day % 3 === 0 ? 3 : 2);
}

export function BookingDemo() {
  const [businessId, setBusinessId] = useState<DemoBusinessId>("realty");
  const business = useMemo(
    () => businessTypes.find((item) => item.id === businessId) ?? businessTypes[0],
    [businessId],
  );

  const [serviceId, setServiceId] = useState(businessTypes[0].services[0].id);
  const [staffId, setStaffId] = useState(businessTypes[0].staff[0].id);
  const [extraId, setExtraId] = useState(businessTypes[0].extras?.[0]?.id ?? "");
  const [dayId, setDayId] = useState(monthDays.find((item) => !item.closed)?.id ?? monthDays[0].id);
  const [slot, setSlot] = useState("");
  const [reservations, setReservations] = useState<ReservationItem[]>(
    businessTypes[0].seedReservations.map((item) => ({ ...item })),
  );
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [slideDir, setSlideDir] = useState<"next" | "prev">("next");
  const [submitted, setSubmitted] = useState(false);

  const service = business.services.find((item) => item.id === serviceId) ?? business.services[0];
  const staff = business.staff.find((item) => item.id === staffId) ?? business.staff[0];
  const extra = business.extras?.find((item) => item.id === extraId) ?? business.extras?.[0];
  const day = monthDays.find((item) => item.id === dayId) ?? monthDays[0];
  const taken = bookedSlotsForDay(dayId);
  const staffFirst = business.model === "medical";

  const steps = useMemo<StepDef[]>(() => {
    const core: StepDef[] = staffFirst
      ? [
          { key: "staff", label: business.staffLabel },
          { key: "service", label: business.serviceLabel },
        ]
      : [
          { key: "service", label: business.serviceLabel },
          { key: "staff", label: business.staffLabel },
        ];

    if (business.extras && business.extraLabel) {
      core.push({ key: "extra", label: business.extraLabel });
    }

    core.push(
      { key: "day", label: "روز" },
      { key: "slot", label: business.slotLabel },
      { key: "confirm", label: "ثبت" },
    );

    return core;
  }, [business, staffFirst]);

  const currentStep = steps[Math.min(stepIndex, steps.length - 1)] ?? steps[0];

  const themeStyle = {
    "--demo-main": business.theme.main,
    "--demo-deep": business.theme.deep,
    "--demo-soft": business.theme.soft,
    "--demo-ink": business.theme.ink,
    "--demo-panel": business.theme.panel,
  } as CSSProperties;

  const summaryRows = [
    { label: business.serviceLabel, value: service.title },
    { label: business.staffLabel, value: staff.title },
    business.extraLabel && extra ? { label: business.extraLabel, value: extra.title } : null,
    { label: "روز", value: `${day.weekday} ${day.label}` },
    { label: business.slotLabel, value: slot || "—" },
  ].filter(Boolean) as { label: string; value: string }[];

  function goToStep(nextIndex: number) {
    if (submitted || nextIndex === stepIndex) return;
    setSlideDir(nextIndex > stepIndex ? "next" : "prev");
    setStepIndex(nextIndex);
  }

  function advanceFrom(index: number) {
    if (index < steps.length - 1) {
      setSlideDir("next");
      setStepIndex(index + 1);
    }
  }

  function changeBusiness(id: DemoBusinessId) {
    const next = businessTypes.find((item) => item.id === id) ?? businessTypes[0];
    setBusinessId(id);
    setServiceId(next.services[0].id);
    setStaffId(next.staff[0].id);
    setExtraId(next.extras?.[0]?.id ?? "");
    setDayId(monthDays.find((item) => !item.closed)?.id ?? monthDays[0].id);
    setSlot("");
    setJustAddedId(null);
    setReservations(next.seedReservations.map((item) => ({ ...item })));
    setSlideDir("next");
    setStepIndex(0);
    setSubmitted(false);
  }

  function pickAndAdvance(index: number, apply: () => void) {
    apply();
    window.setTimeout(() => advanceFrom(index), 180);
  }

  function confirmReservation() {
    if (!slot) return;
    const id = `user-${Date.now()}`;
    const when = `${day.weekday} ${day.label} · ${slot}`;
    const nextItem: ReservationItem = {
      id,
      customer: "شما (آزمایشی)",
      service: service.title,
      staff: staff.title,
      when: extra ? `${when} · ${extra.title}` : when,
      status: "new",
    };
    setReservations((current) => [nextItem, ...current]);
    setJustAddedId(id);
    setSubmitted(true);
  }

  function startNewReservation() {
    setSlot("");
    setSubmitted(false);
    setSlideDir("next");
    setStepIndex(0);
  }

  const leadingBlanks = Array.from({ length: MONTH_START_WEEKDAY });

  return (
    <div className={styles.demoShell} style={themeStyle} data-model={business.model}>
      <div className={styles.demoTabs} role="tablist" aria-label="نوع کسب‌وکار">
        {businessTypes.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === businessId}
            className={`${styles.demoTab} ${item.id === businessId ? styles.demoTabOn : ""}`}
            onClick={() => changeBusiness(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className={styles.demoLayout}>
        <div className={styles.demoControls}>
          <p className={styles.demoModelNote}>{business.note}</p>

          {!submitted ? (
            <div className={styles.stepRail} role="tablist" aria-label="مراحل رزرو">
              {steps.map((step, index) => (
                <button
                  key={step.key}
                  type="button"
                  role="tab"
                  aria-selected={index === stepIndex}
                  className={`${styles.stepRailItem} ${
                    index === stepIndex
                      ? styles.stepRailOn
                      : index < stepIndex
                        ? styles.stepRailDone
                        : ""
                  }`}
                  onClick={() => goToStep(index)}
                >
                  <span>{formatPersianNumber(index + 1)}</span>
                  {step.label}
                </button>
              ))}
            </div>
          ) : null}

          <div className={styles.stepViewport}>
            {submitted ? (
              <div className={styles.stepSuccess} role="status">
                <span className={styles.stepSuccessIcon} aria-hidden="true">
                  <CheckCircle2 size={28} />
                </span>
                <strong>درخواست رزرو ثبت شد</strong>
                <p>
                  نوبت آزمایشی شما برای {day.weekday} {day.label} ساعت {slot} ثبت شد و در لیست سمت چپ
                  قابل مشاهده است.
                </p>
                <dl className={styles.summaryForm}>
                  {summaryRows.map((row) => (
                    <div key={row.label} className={styles.summaryRow}>
                      <dt>{row.label}</dt>
                      <dd>{row.value}</dd>
                    </div>
                  ))}
                </dl>
                <button type="button" className={styles.demoConfirmBtn} onClick={startNewReservation}>
                  رزرو جدید
                </button>
              </div>
            ) : (
              <div
                key={`${businessId}-${currentStep.key}-${stepIndex}`}
                className={`${styles.stepSlide} ${
                  slideDir === "next" ? styles.stepSlideNext : styles.stepSlidePrev
                }`}
              >
                {currentStep.key === "service" ? (
                  <OptionGroup
                    label={business.serviceLabel}
                    options={business.services}
                    value={service.id}
                    onChange={(id) => pickAndAdvance(stepIndex, () => setServiceId(id))}
                  />
                ) : null}

                {currentStep.key === "staff" ? (
                  <OptionGroup
                    label={business.staffLabel}
                    options={business.staff}
                    value={staff.id}
                    onChange={(id) => pickAndAdvance(stepIndex, () => setStaffId(id))}
                  />
                ) : null}

                {currentStep.key === "extra" && business.extras && business.extraLabel ? (
                  <OptionGroup
                    label={business.extraLabel}
                    options={business.extras}
                    value={extra?.id ?? ""}
                    onChange={(id) => pickAndAdvance(stepIndex, () => setExtraId(id))}
                  />
                ) : null}

                {currentStep.key === "day" ? (
                  <div>
                    <div className={styles.calHead}>
                      <span className={styles.controlLabel}>روز · {MONTH_NAME}</span>
                      <small>روزهای تعطیل قابل انتخاب نیستند</small>
                    </div>
                    <div className={styles.calWeekdays} aria-hidden="true">
                      {WEEKDAY_SHORT.map((item) => (
                        <span key={item}>{item}</span>
                      ))}
                    </div>
                    <div className={styles.calGrid} role="group" aria-label="تقویم ماه">
                      {leadingBlanks.map((_, index) => (
                        <span key={`blank-${index}`} className={styles.calBlank} />
                      ))}
                      {monthDays.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          disabled={item.closed}
                          className={`${styles.calDay} ${item.id === dayId ? styles.calDayOn : ""}`}
                          aria-pressed={item.id === dayId}
                          aria-label={`${item.weekday} ${item.label}`}
                          onClick={() =>
                            pickAndAdvance(stepIndex, () => {
                              setDayId(item.id);
                              if (bookedSlotsForDay(item.id).includes(slot)) setSlot("");
                            })
                          }
                        >
                          <strong>{toPersianDigits(item.day)}</strong>
                          <span>{item.weekday.slice(0, 2)}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {currentStep.key === "slot" ? (
                  <div>
                    <div className={styles.calHead}>
                      <span className={styles.controlLabel}>{business.slotLabel}</span>
                      <small>
                        {day.weekday} {day.label}
                      </small>
                    </div>
                    <div className={styles.slotGrid} role="group" aria-label={business.slotLabel}>
                      {WORKING_SLOTS.map((item) => {
                        const disabled = taken.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            disabled={disabled}
                            className={`${styles.slotChip} ${item === slot ? styles.slotOn : ""}`}
                            aria-pressed={item === slot}
                            aria-label={disabled ? `${item} پر است` : item}
                            onClick={() => pickAndAdvance(stepIndex, () => setSlot(item))}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {currentStep.key === "confirm" ? (
                  <div className={styles.stepConfirm}>
                    <span className={styles.controlLabel}>خلاصه درخواست رزرو</span>
                    <dl className={styles.summaryForm}>
                      {summaryRows.map((row) => (
                        <div key={row.label} className={styles.summaryRow}>
                          <dt>{row.label}</dt>
                          <dd>{row.value}</dd>
                        </div>
                      ))}
                    </dl>
                    <button
                      type="button"
                      className={styles.demoConfirmBtn}
                      disabled={!slot}
                      onClick={confirmReservation}
                    >
                      <CalendarPlus2 size={16} aria-hidden="true" />
                      {slot
                        ? `${business.confirmVerb} · ${slot}`
                        : `ابتدا ${business.slotLabel} خالی را انتخاب کنید`}
                    </button>
                    {!slot ? (
                      <button
                        type="button"
                        className={styles.stepBackBtn}
                        onClick={() => goToStep(steps.findIndex((step) => step.key === "slot"))}
                      >
                        <ChevronRight size={14} aria-hidden="true" />
                        بازگشت به انتخاب زمان
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            )}
          </div>

          {!submitted && stepIndex > 0 && currentStep.key !== "confirm" ? (
            <button
              type="button"
              className={styles.stepBackBtn}
              onClick={() => goToStep(stepIndex - 1)}
            >
              <ChevronRight size={14} aria-hidden="true" />
              مرحله قبل
            </button>
          ) : null}
        </div>

        <aside className={styles.bookingListPanel} aria-live="polite">
          <div className={styles.bookingListHead}>
            <div>
              <strong>{business.previewTitle}</strong>
              <small>{business.previewHint}</small>
            </div>
            <span className={styles.bookingListCount}>
              {formatPersianNumber(reservations.length)} رزرو
            </span>
          </div>

          <ul className={styles.bookingList}>
            {reservations.map((item) => (
              <li
                key={item.id}
                className={`${styles.bookingItem} ${item.id === justAddedId ? styles.bookingItemNew : ""}`}
              >
                <div className={styles.bookingItemTop}>
                  <strong>{item.customer}</strong>
                  <StatusBadge status={item.status} />
                </div>
                <p>
                  <UserRound size={13} aria-hidden="true" />
                  {item.service} · {item.staff}
                </p>
                <p>
                  <Clock3 size={13} aria-hidden="true" />
                  {item.when}
                </p>
              </li>
            ))}
          </ul>

          <div className={styles.bookingListFoot}>
            <small>{business.label}</small>
            <span>
              انتخاب فعلی: {service.title}
              {slot ? ` · ${day.label} ${slot}` : " · منتظر انتخاب زمان"}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: ReservationItem["status"] }) {
  const label =
    status === "new" ? "تازه ثبت شد" : status === "pending" ? "در انتظار" : "تأیید شده";
  return (
    <span
      className={`${styles.bookingStatus} ${
        status === "new"
          ? styles.bookingStatusNew
          : status === "pending"
            ? styles.bookingStatusPending
            : styles.bookingStatusOk
      }`}
    >
      {status === "new" ? <Check size={11} aria-hidden="true" /> : null}
      {label}
    </span>
  );
}

function OptionGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: string; title: string; meta?: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div>
      <span className={styles.controlLabel}>{label}</span>
      <div className={styles.optionGrid} role="group" aria-label={label}>
        {options.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`${styles.optionCard} ${item.id === value ? styles.optionCardOn : ""}`}
            aria-pressed={item.id === value}
            onClick={() => onChange(item.id)}
          >
            <strong>{item.title}</strong>
            {item.meta ? <small>{item.meta}</small> : null}
          </button>
        ))}
      </div>
    </div>
  );
}
