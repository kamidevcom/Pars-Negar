import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowDown } from "lucide-react";
import { formatPersianNumber } from "@/lib/format";
import { siteConfig } from "@/data/site-config";
import {
  brochureItemHref,
  brochureItems,
  realEstateChallenges,
  realEstateExtras,
  realEstatePath,
  realEstateRequestHref,
} from "./real-estate-content";
import styles from "./real-estate.module.css";

export function RealEstateLanding() {
  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="real-estate-title">
        <Image
          src="/images/covers/pages/industries-final.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.heroBg}
        />
        <div className={styles.heroVeil} aria-hidden="true" />
        <div className={styles.heroInner}>
          <p className={styles.brand}>
            {siteConfig.name}
            <span>بروشور خدمات آژانس‌های املاک</span>
          </p>
          <h1 id="real-estate-title">دفتر املاک‌تان را حرفه‌ای‌تر از همسایه‌ها نشان دهید</h1>
          <p className={styles.heroLead}>
            از کارت ویزیت و سربرگ تا فرم فایل، تابلو و سایت معرفی ملک؛ اقلام پرتقاضای مشاوران
            املاک را یک‌جا ببینید و همان را درخواست دهید.
          </p>
          <div className={styles.heroActions}>
            <a href="#brochure" className={styles.ctaPrimary} data-no-transition>
              مشاهده بروشور خدمات
              <ArrowDown size={18} aria-hidden="true" />
            </a>
            <Link href={realEstateRequestHref} className={styles.ctaGhost}>
              درخواست مشاوره
            </Link>
          </div>
        </div>
      </section>

      <section id="brochure" className={styles.section} aria-labelledby="brochure-heading">
        <div className={styles.container}>
          <div className={styles.sectionHead}>
            <span className={styles.eyebrow}>بروشور خدمات</span>
            <h2 id="brochure-heading">اقلام پرتقاضای مشاوران و مدیران آژانس</h2>
            <p className={styles.lead}>
              هر مورد برای یک نیاز روزمره دفتر املاک طراحی شده؛ روی هر کدام بزنید تا همان خدمت
              در فرم درخواست پیش‌انتخاب شود.
            </p>
          </div>

          <div className={styles.catalog}>
            {brochureItems.map((item, index) => (
              <article
                key={item.id}
                className={`${styles.item} ${item.highlight ? styles.itemHighlight : ""}`}
              >
                <span className={styles.itemIndex} aria-hidden="true">
                  {formatPersianNumber(index + 1)}
                </span>
                <div className={styles.itemBody}>
                  <h3>{item.title}</h3>
                  <p className={styles.benefit}>{item.benefit}</p>
                  <p className={styles.detail}>{item.detail}</p>
                  <Link href={brochureItemHref(item)} className={styles.itemLink}>
                    درخواست این مورد
                    <ArrowLeft size={16} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.sectionAlt}`} aria-labelledby="challenges-heading">
        <div className={styles.container}>
          <div className={styles.sectionHead}>
            <span className={styles.eyebrow}>چرا این‌ها مهم‌اند</span>
            <h2 id="challenges-heading">سه چالشی که بیشتر آژانس‌ها با آن مواجه‌اند</h2>
            <p className={styles.lead}>
              بازار محلی املاک شلوغ است؛ تمایز از ظاهر حرفه‌ای و نظم پیگیری شروع می‌شود، نه فقط
              تعداد فایل.
            </p>
          </div>
          <div className={styles.challengeGrid}>
            {realEstateChallenges.map((challenge) => (
              <article key={challenge.id} className={styles.challenge}>
                <h3>{challenge.title}</h3>
                <p>{challenge.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="path-heading">
        <div className={styles.container}>
          <div className={styles.sectionHead}>
            <span className={styles.eyebrow}>مسیر پیشنهادی</span>
            <h2 id="path-heading">از اقلام پایه تا سامانه پیگیری</h2>
            <p className={styles.lead}>
              لازم نیست همه‌چیز را یک‌جا سفارش دهید؛ معمولاً این سه گام برای دفترهای در حال رشد
              کافی و منطقی است.
            </p>
          </div>
          <div className={styles.pathList}>
            {realEstatePath.map((step) => (
              <article key={step.id} className={styles.pathItem}>
                <span className={styles.stepBadge} aria-hidden="true">
                  {step.step}
                </span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.sectionAlt}`} aria-labelledby="extras-heading">
        <div className={styles.container}>
          <div className={styles.sectionHead}>
            <span className={styles.eyebrow}>جزئیات جذاب برای صاحب آژانس</span>
            <h2 id="extras-heading">چیزهایی که دفتر را جلوتر از رقبا می‌برد</h2>
          </div>
          <div className={styles.extras}>
            {realEstateExtras.map((extra) => (
              <div key={extra.id} className={styles.extra}>
                <strong>{extra.title}</strong>
                <span>{extra.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="final-heading">
        <div className={styles.container}>
          <div className={styles.final}>
            <h2 id="final-heading">بگویید دفترتان کجای کار است</h2>
            <p>
              وضعیت فعلی آژانس را در چند خط بنویسید؛ ترکیب مناسب اقلام چاپی، هویت و سیستم را
              پیشنهاد می‌دهیم — بدون تعهد اولیه.
            </p>
            <div className={styles.finalActions}>
              <Link href={realEstateRequestHref} className={styles.ctaPrimary}>
                ثبت درخواست آژانس املاک
                <ArrowLeft size={18} aria-hidden="true" />
              </Link>
              <Link href="/consultation" className={styles.ctaGhost}>
                مشاوره اولیه
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
