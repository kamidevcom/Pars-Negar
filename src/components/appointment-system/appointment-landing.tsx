import type { CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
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
import { PageHero } from "@/components/pages/page-hero";
import { AddServiceButton } from "@/components/services/service-order-cart";
import type { FAQItem, Service, ServiceCategory } from "@/lib/types";
import { formatServicePrice } from "@/lib/format";
import { serviceCoverSrc } from "@/lib/covers";
import {
  APPOINTMENT_SERVICE_SLUG,
  capabilityGroups,
  capabilityModules,
  comparisonRows,
  localCoverage,
  pricingTiers,
  processSteps,
  suitableBusinesses,
} from "./appointment-content";
import { BookingDemo } from "./booking-demo";
import { HeroShowcase } from "./hero-showcase";
import { NeedsAssessment } from "./needs-assessment";
import styles from "./appointment.module.css";

interface AppointmentLandingProps {
  service: Service;
  category?: ServiceCategory | null;
  faqs?: FAQItem[];
}

const VALUE_ICONS: LucideIcon[] = [MessagesSquare, Clock3, BellOff, BarChart3];

export function AppointmentLanding({ service, category, faqs = [] }: AppointmentLandingProps) {
  const requestHref = `/request?service=${APPOINTMENT_SERVICE_SLUG}`;
  const priceLabel = formatServicePrice(service);

  return (
    <div className={styles.page}>
      <PageHero
        breadcrumbPath={`/services/${service.slug}`}
        breadcrumbs={[
          { label: "خانه", href: "/" },
          { label: "خدمات", href: "/services" },
          ...(category
            ? [{ label: category.title, href: `/categories/${category.slug}` }]
            : []),
          { label: service.title },
        ]}
        eyebrow={category?.title}
        title={service.title}
        description={service.summary}
        imageSrc={serviceCoverSrc(service.slug)}
        imageAlt="نمونه‌های سیستم نوبت‌دهی آنلاین برای کسب‌وکارهای مختلف"
        visualContent={<HeroShowcase />}
        className={styles.heroWithSlider}
        actions={
          <>
            <AddServiceButton service={service} />
            <Link href={requestHref} className={styles.primaryCta}>
              ثبت درخواست
              <ArrowLeft size={16} aria-hidden="true" />
            </Link>
          </>
        }
        meta={
          <p className={styles.heroPriceMeta}>
            {priceLabel}
            <span>مبلغ نهایی بسته به دامنه پروژه</span>
          </p>
        }
      />

      <section className={styles.priceStrip} aria-labelledby="appointment-price-title">
        <div className={styles.sectionInner}>
          <div className={styles.priceStripHead}>
            <div>
              <span className={styles.eyebrow}>قیمت و سفارش</span>
              <h2 id="appointment-price-title">شروع از ۵ میلیون تومان</h2>
              <p className={styles.sectionLead}>{service.pricingNote}</p>
            </div>
            <div className={styles.priceStripActions}>
              <strong className={styles.priceStripAmount}>{priceLabel}</strong>
              <AddServiceButton service={service} showLabel />
            </div>
          </div>
          <div className={styles.tierGrid}>
            {pricingTiers.map((tier) => (
              <article key={tier.id} className={styles.tierItem}>
                <strong>{tier.title}</strong>
                <em>{tier.priceLabel}</em>
                <p>{tier.text}</p>
              </article>
            ))}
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
          <h2 id="appointment-demo-title">لیست رزروها را در لحظه ببینید</h2>
          <BookingDemo />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="appointment-capabilities-title">
        <div className={styles.sectionInner}>
          <span className={styles.eyebrow}>امکانات قابل پیاده‌سازی</span>
          <h2 id="appointment-capabilities-title">بر اساس نیاز شما طراحی میشود</h2>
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
                    <div className={styles.bizCopy}>
                      <strong>{item.title}</strong>
                      <p>{item.text}</p>
                    </div>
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
        className={`${styles.section} ${styles.sectionSoft}`}
        aria-labelledby="appointment-local-title"
      >
        <div className={styles.sectionInner}>
          <span className={styles.eyebrow}>{localCoverage.eyebrow}</span>
          <h2 id="appointment-local-title">{localCoverage.title}</h2>
          <p className={styles.sectionLead}>{localCoverage.lead}</p>
          <ul className={styles.factorList}>
            {localCoverage.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <div className={styles.localActions}>
            <Link href={localCoverage.ctaHref} className={styles.primaryCta}>
              {localCoverage.ctaLabel}
              <ArrowLeft size={16} aria-hidden="true" />
            </Link>
            <p className={styles.articleLink}>
              بیشتر بخوانید:{" "}
              <Link href={localCoverage.articleHref}>{localCoverage.articleLabel}</Link>
            </p>
          </div>
        </div>
      </section>

      <section
        id="appointment-needs"
        className={styles.section}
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
        <section
          className={`${styles.section} ${styles.sectionSoft}`}
          aria-labelledby="appointment-faq-title"
        >
          <div className={styles.sectionInner}>
            <span className={styles.eyebrow}>سؤال‌های رایج</span>
            <h2 id="appointment-faq-title">قبل از ثبت درخواست بدانید</h2>
            <div className={styles.faqWrap}>
              <FAQAccordion items={faqs} />
            </div>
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
                ثبت درخواست
                <ArrowLeft size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className={styles.mobileBuyBar}>
        <div className={styles.mobileBuyInner}>
          <div>
            <small>شروع قیمت</small>
            <strong>{priceLabel}</strong>
          </div>
          <AddServiceButton service={service} showLabel />
        </div>
      </div>
      <div className={styles.mobileBuySpacer} aria-hidden="true" />
    </div>
  );
}
