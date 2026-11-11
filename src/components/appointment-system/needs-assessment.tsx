"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  APPOINTMENT_SERVICE_SLUG,
  featureOptions,
} from "./appointment-content";
import styles from "./appointment.module.css";

export function NeedsAssessment() {
  const [selected, setSelected] = useState<string[]>([
    "online-booking",
    "calendar",
    "staff-services",
  ]);

  const selectedLabels = useMemo(
    () => featureOptions.filter((item) => selected.includes(item.id)).map((item) => item.label),
    [selected],
  );

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id],
    );
  }

  const requestHref = `/request?service=${APPOINTMENT_SERVICE_SLUG}`;

  return (
    <div className={styles.needsShell}>
      <div className={styles.featureGrid} role="group" aria-label="امکانات موردنظر">
        {featureOptions.map((item) => {
          const checked = selected.includes(item.id);
          return (
            <label
              key={item.id}
              className={`${styles.featureOption} ${checked ? styles.featureOn : ""}`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggle(item.id)}
              />
              <span>{item.label}</span>
            </label>
          );
        })}
      </div>

      <div className={styles.needsSummary}>
        <h3>خلاصه درخواست شما</h3>
        {selectedLabels.length ? (
          <>
            <p>
              برای پروژه سیستم نوبت‌دهی، این امکانات را به‌عنوان اولویت اولیه مشخص کرده‌اید.
              در بررسی دامنه مشخص می‌شود کدام‌ها در نسخه اول و کدام‌ها در مراحل بعد قرار بگیرند.
            </p>
            <ul className={styles.needsChips}>
              {selectedLabels.map((label) => (
                <li key={label} className={styles.needsChip}>
                  {label}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p>حداقل یک امکان را انتخاب کنید تا خلاصه درخواست شکل بگیرد.</p>
        )}

        <div className={styles.needsActions}>
          <Link href={requestHref} className={styles.primaryCta}>
            ثبت درخواست
            <ArrowLeft size={16} aria-hidden="true" />
          </Link>
          <Link href="/consultation" className={styles.secondaryCta}>
            مشاوره اولیه
          </Link>
        </div>
      </div>
    </div>
  );
}
