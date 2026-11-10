import type { CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowDown,
  BarChart3,
  BellOff,
  Building2,
  Clock3,
  GraduationCap,
  MessagesSquare,
  Scissors,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";
import { FAQAccordion } from "@/components/faq/faq-accordion";
import type { FAQItem, Service } from "@/lib/types";
import {
  APPOINTMENT_SERVICE_SLUG,
  capabilityGroups,
  capabilityModules,
  comparisonRows,
  processSteps,
  suitableBusinesses,
} from "./appointment-content";
import { BookingDemo } from "./booking-demo";
import { HeroShowcase } from "./hero-showcase";
import { NeedsAssessment } from "./needs-assessment";
import styles from "./appointment.module.css";

interface AppointmentLandingProps {
  service: Service;
  faqs: FAQItem[];
}

const VALUE_ICONS: LucideIcon[] = [MessagesSquare, Clock3, BellOff, BarChart3];

export function AppointmentLanding({ service, faqs }: AppointmentLandingProps) {
  const requestHref = `/request?service=${APPOINTMENT_SERVICE_SLUG}`;

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="appointment-title">
        <Image
          src="/images/services/appointment-system/hero.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.heroPhoto}
        />
        <div className={styles.heroScrim} aria-hidden="true" />

        <div className={styles.heroScene}>
          <HeroShowcase />
        </div>

        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <p className={styles.brand}>پارس نگار</p>
            <h1 id="appointment-title">
              طراحی سیستم نوبت‌دهی آنلاین
              <br />
              اختصاصی
            </h1>
            <p className={styles.heroLead}>
              سیستم رزرو نوبت را متناسب با خدمات، کارکنان و قوانین کسب‌وکار خود بسازید؛
              مشتری آنلاین وقت بگیرد و تیم شما ظرفیت را شفاف مدیریت کند.
            </p>
            <div className={styles.heroActions}>
              <Link href={requestHref} className={styles.primaryCta}>
                درخواست مشاوره و استعلام
                <ArrowLeft size={16} aria-hidden="true" />
              </Link>
              <a href="#appointment-demo" className={styles.secondaryCta} data-no-transition>
                تجربه دموی رزرو
                <ArrowDown size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-label="چالش‌های نوبت‌دهی">
        <div className={styles.sectionInner}>
          <div className={styles.valueGrid}>
            {service.problems.map((problem, index) => {
              const Icon = VALUE_ICONS[index % VALUE_ICONS.length];
              return (
                <div key={problem} className={styles.valueItem}>
                  <span className={styles.valueIcon} aria-hidden="true">
                    <Icon />
                  </span>
                  <p>{problem}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="appointment-demo"
        className={`${styles.section} ${styles.sectionSoft}`}
        aria-labelledby="appointment-demo-title"
      >
        <div className={styles.sectionInner}>
          <span className={styles.eyebrow}>پنل رزرو آزمایشی</span>
          <h2 id="appointment-demo-title">لیست رزروها را زنده ببینید</h2>
          <p className={styles.sectionLead}>
            حوزه کاری را از تب‌ها انتخاب کنید، زمان بگیرید و ببینید رزرو تازه چطور به پنل لیست اضافه می‌شود.
            خروجی پروژه نهایی بر اساس نیاز شما طراحی می‌شود.
          </p>
          <BookingDemo />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="appointment-capabilities-title">
        <div className={styles.sectionInner}>
          <span className={styles.eyebrow}>امکانات قابل پیاده‌سازی</span>
          <h2 id="appointment-capabilities-title">بر اساس دامنه پروژه انتخاب می‌شوند</h2>
          <p className={styles.sectionLead}>
            فهرست زیر قابلیت‌های رایجی است که می‌توان در سامانه گنجاند؛ نه امکانات قطعی همه پروژه‌ها.
          </p>
          <div className={styles.capGrid}>
            {capabilityGroups.map((group) => (
              <div key={group.title} className={styles.capItem}>
                <strong>{group.title}</strong>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.sectionSoft}`} aria-labelledby="appointment-biz-title">
        <div className={styles.sectionInner}>
          <span className={styles.eyebrow}>کاربرد</span>
          <h2 id="appointment-biz-title">برای چه کسب‌وکارهایی مناسب است؟</h2>
          <p className={styles.sectionLead}>
            از سالن و مطب تا املاک و آموزش؛ هر حوزه قوانین رزرو خودش را دارد و سامانه باید همان مسیر را پشتیبانی کند.
          </p>
          <div className={styles.bizGrid}>
            {suitableBusinesses.map((item) => {
              const Icon =
                item.id === "salon"
                  ? Scissors
                  : item.id === "clinic"
                    ? Stethoscope
                    : item.id === "realty"
                      ? Building2
                      : GraduationCap;

              return (
                <article
                  key={item.id}
                  className={styles.bizItem}
                  style={
                    {
                      "--biz-accent": item.accent,
                      "--biz-soft": item.soft,
                    } as CSSProperties
                  }
                >
                  <div className={styles.bizMedia} style={{ position: "relative" }}>
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes="(max-width: 960px) 92vw, 480px"
                      className={styles.bizImage}
                    />
                    <div className={styles.bizMediaShade} aria-hidden="true" />
                    <span className={styles.bizIcon} aria-hidden="true">
                      <Icon size={18} />
                    </span>
                    <span className={styles.bizHighlight}>{item.highlight}</span>
                  </div>
                  <div className={styles.bizCopy}>
                    <strong>{item.title}</strong>
                    <p>{item.text}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="appointment-compare-title">
        <div className={styles.sectionInner}>
          <span className={styles.eyebrow}>انتخاب مسیر</span>
          <h2 id="appointment-compare-title">سامانه آماده یا طراحی اختصاصی؟</h2>
          <p className={styles.sectionLead}>
            اگر نیاز شما استاندارد است، محصول آماده ممکن است کافی باشد. اگر قوانین نوبت، نقش‌ها و اتصال‌ها خاص‌اند، طراحی اختصاصی کنترل بیشتری می‌دهد.
          </p>
          <div className={styles.compare}>
            <table>
              <thead>
                <tr>
                  <th scope="col">موضوع</th>
                  <th scope="col">سامانه آماده</th>
                  <th scope="col">طراحی اختصاصی</th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr key={row.topic}>
                    <td>{row.topic}</td>
                    <td>{row.ready}</td>
                    <td>{row.custom}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={styles.compareNote}>
            هدف مقایسه، انتخاب درست است؛ نه رد کردن همه سامانه‌های آماده.
          </p>
        </div>
      </section>

      <section className={`${styles.section} ${styles.sectionSoft}`} aria-labelledby="appointment-modules-title">
        <div className={styles.sectionInner}>
          <span className={styles.eyebrow}>قابلیت‌ها</span>
          <h2 id="appointment-modules-title">بخش‌هایی که در سامانه پوشش داده می‌شوند</h2>
          <p className={styles.sectionLead}>
            این‌ها بلوک‌های اصلی یک سیستم نوبت‌دهی‌اند؛ در هر پروژه فقط بخش‌های لازم برای کسب‌وکار شما فعال می‌شوند.
          </p>
          <div className={styles.moduleGrid}>
            {capabilityModules.map((item) => (
              <article key={item.title} className={styles.moduleItem}>
                <strong>{item.title}</strong>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
          {service.timeline ? (
            <p className={styles.priceNote}>زمان‌بندی تقریبی تحویل: {service.timeline}</p>
          ) : null}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="appointment-process-title">
        <div className={styles.sectionInner}>
          <span className={styles.eyebrow}>مسیر اجرا</span>
          <h2 id="appointment-process-title">از نیازسنجی تا تحویل</h2>
          <div className={styles.steps}>
            {processSteps.map((step) => (
              <article key={step.title} className={styles.stepItem}>
                <strong>{step.title}</strong>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="appointment-needs"
        className={`${styles.section} ${styles.sectionSoft}`}
        aria-labelledby="appointment-needs-title"
      >
        <div className={styles.sectionInner}>
          <span className={styles.eyebrow}>نیازسنجی سریع</span>
          <h2 id="appointment-needs-title">امکانات موردنظر خود را مشخص کنید</h2>
          <p className={styles.sectionLead}>
            چند اولویت را انتخاب کنید تا خلاصه درخواست شکل بگیرد؛ سپس همان مسیر ثبت سفارش سایت را ادامه دهید.
          </p>
          <NeedsAssessment />
        </div>
      </section>

      {faqs.length > 0 ? (
        <section className={styles.section} aria-labelledby="appointment-faq-title">
          <div className={styles.sectionInner}>
            <span className={styles.eyebrow}>پرسش‌های پرتکرار</span>
            <h2 id="appointment-faq-title">قبل از سفارش، این‌ها را روشن کنید</h2>
            <div className={styles.faqWrap}>
              <FAQAccordion items={faqs} />
            </div>
            <p className={styles.articleLink}>
              اگر هنوز در مرحله تحقیق هستید، مقاله{" "}
              <Link href="/blog/online-appointment-system-guide">
                سیستم نوبت‌دهی آنلاین چیست؟
              </Link>{" "}
              را هم ببینید.
            </p>
          </div>
        </section>
      ) : null}

      <section className={styles.section} aria-labelledby="appointment-final-title">
        <div className={styles.sectionInner}>
          <div className={styles.finalCta}>
            <div>
              <h2 id="appointment-final-title">آماده بررسی پروژه نوبت‌دهی خود هستید؟</h2>
              <p>
                درخواست را ثبت کنید تا دامنه امکانات، برآورد هزینه و زمان‌بندی برای کسب‌وکار شما مشخص شود.
                تا رسیدن به توافق، تعهدی ایجاد نمی‌شود.
              </p>
            </div>
            <div className={styles.needsActions}>
              <Link href={requestHref} className={styles.primaryCta}>
                ثبت درخواست سفارش
                <ArrowLeft size={16} aria-hidden="true" />
              </Link>
              <Link href="/consultation" className={styles.secondaryCta}>
                درخواست مشاوره
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
