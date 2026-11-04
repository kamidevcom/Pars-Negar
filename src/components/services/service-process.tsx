import Link from "next/link";
import { toPersianDigits } from "@/lib/format";
import styles from "./service-process.module.css";

const SERVICE_FLOW = [
  {
    id: 1,
    title: "ثبت درخواست",
    text: "نیازتان را ساده بنویسید؛ لازم نیست راهکار دقیق را بدانید.",
  },
  {
    id: 2,
    title: "بررسی و پیشنهاد",
    text: "شرایط شما را می‌سنجیم و مسیر مناسب را پیشنهاد می‌دهیم.",
  },
  {
    id: 3,
    title: "توافق شفاف",
    text: "دامنه کار، هزینه و زمان‌بندی قبل از شروع روشن می‌شود.",
  },
  {
    id: 4,
    title: "اجرا",
    text: "کار با هماهنگی یک نقطه ارتباط پیش می‌رود.",
  },
  {
    id: 5,
    title: "تحویل",
    text: "خروجی نهایی را تحویل می‌گیرید و مسیر ادامه مشخص است.",
  },
] as const;

export function ServiceProcess() {
  return (
    <div className={styles.wrap}>
      <ol className={styles.list}>
        {SERVICE_FLOW.map((step) => (
          <li key={step.id} className={styles.item}>
            <div className={styles.top}>
              <span className={styles.number} aria-hidden="true">
                {toPersianDigits(step.id)}
              </span>
              <h3 className={styles.title}>
                <span className="sr-only">مرحله {toPersianDigits(step.id)}: </span>
                {step.title}
              </h3>
            </div>
            <p className={styles.text}>{step.text}</p>
          </li>
        ))}
      </ol>

      <div className={styles.footer}>
        <p className={styles.note}>جزئیات هر پروژه بر اساس دامنه کار تنظیم می‌شود.</p>
        <Link href="/process" className={styles.link}>
          فرایند کامل همکاری
        </Link>
      </div>
    </div>
  );
}
