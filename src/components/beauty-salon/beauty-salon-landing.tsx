"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, ChevronDown, Gift, Palette, Phone, Smartphone, Sparkles, Timer } from "lucide-react";
import { FAQAccordion } from "@/components/faq/faq-accordion";
import { formatPersianNumber } from "@/lib/format";
import { SalonApplication } from "./salon-application";
import { SalonStudio } from "./salon-studio";
import { CAMPAIGN_CAPACITY, CAMPAIGN_FILLED_SEATS, salonFaq, salonProblems } from "./salon-content";
import styles from "./salon.module.css";

interface BeautySalonLandingProps {
  initialSalonName?: string;
  phone?: { value: string; href: string };
  hours?: string;
}

const gifts = [
  { id: "catalog", icon: Smartphone, title: "کاتالوگ دیجیتال", includes: ["خدمات و قیمت‌ها", "نمونه‌کار هر خدمت", "لینک بیو و QR"] },
  { id: "identity", icon: Palette, title: "هویت بصری", includes: ["لوگوی اختصاصی", "پالت رنگ", "فونت و قواعد طراحی"] },
];

export function BeautySalonLanding({ initialSalonName = "", phone, hours }: BeautySalonLandingProps) {
  const [salonName, setSalonName] = useState(initialSalonName);
  const [stickyVisible, setStickyVisible] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const applyRef = useRef<HTMLElement>(null);
  const finalRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const seen = new Map<Element, boolean>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => seen.set(entry.target, entry.isIntersecting));
      const heroVisible = heroRef.current ? seen.get(heroRef.current) ?? true : true;
      const applyVisible = applyRef.current ? seen.get(applyRef.current) ?? false : false;
      const finalVisible = finalRef.current ? seen.get(finalRef.current) ?? false : false;
      setStickyVisible(!heroVisible && !applyVisible && !finalVisible);
    });
    [heroRef.current, applyRef.current, finalRef.current].forEach((element) => element && observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const catalogProblems = salonProblems.filter((problem) => problem.gift === "catalog");
  const identityProblems = salonProblems.filter((problem) => problem.gift === "identity");

  return (
    <div className={styles.page}>
      <section ref={heroRef} className={styles.hero} aria-labelledby="salon-title">
        <Image src="/images/beauty-salon/hero.webp" alt="" fill preload sizes="100vw" className={styles.heroBg} />
        <div className={styles.heroInner}>
          <span className={styles.badge}><Sparkles size={14} aria-hidden="true" /> طرح ویژهٔ سالن‌های زیبایی</span>
          <h1 id="salon-title">کاتالوگ دیجیتال و هویت بصری، <em>رایگان</em> برای {formatPersianNumber(CAMPAIGN_CAPACITY)} سالن زیبایی</h1>
          <p>یک تست ۶۰ ثانیه‌ای بدهید، ببینید ویترین سالن‌تان کجا مشتری را از دست می‌دهد و برای یکی از {formatPersianNumber(CAMPAIGN_CAPACITY)} جایگاه رایگان درخواست بدهید.</p>
          <div className={styles.capacity}>
            <div className={styles.capacityStatus}>
              <span><b>{formatPersianNumber(CAMPAIGN_FILLED_SEATS)}</b> از {formatPersianNumber(CAMPAIGN_CAPACITY)} جایگاه پر شد</span>
              <strong>فقط {formatPersianNumber(CAMPAIGN_CAPACITY - CAMPAIGN_FILLED_SEATS)} جایگاه خالی</strong>
            </div>
            <div className={styles.capacityMeter} aria-hidden="true">
              <span style={{ width: `${(CAMPAIGN_FILLED_SEATS / CAMPAIGN_CAPACITY) * 100}%` }} />
            </div>
            <div className={styles.seats} role="img" aria-label={`${formatPersianNumber(CAMPAIGN_FILLED_SEATS)} جایگاه از ${formatPersianNumber(CAMPAIGN_CAPACITY)} جایگاه رایگان پر شده و ${formatPersianNumber(CAMPAIGN_CAPACITY - CAMPAIGN_FILLED_SEATS)} جایگاه خالی مانده است`}>
              {Array.from({ length: CAMPAIGN_CAPACITY }, (_, index) => (
                <i
                  key={index}
                  aria-hidden="true"
                  className={index < CAMPAIGN_FILLED_SEATS ? styles.seatFilled : index === CAMPAIGN_FILLED_SEATS ? styles.seatNext : styles.seatOpen}
                  style={{ "--seat-index": index } as CSSProperties}
                >
                  {index < CAMPAIGN_FILLED_SEATS ? <Check size={16} strokeWidth={3.2} /> : formatPersianNumber(index + 1)}
                </i>
              ))}
            </div>
          </div>
          <a href="#salon-apply" className={styles.ctaCheckup} data-no-transition>
            <span className={styles.ctaCheckupIcon} aria-hidden="true"><Timer size={20} /></span>
            <span className={styles.ctaCheckupText}>شروع تست ۶۰ ثانیه‌ای<small>و رزرو جایگاه رایگان سالن</small></span>
            <span className={styles.ctaCheckupArrow} aria-hidden="true"><ArrowLeft size={18} /></span>
          </a>
          <a href="#salon-gifts" className={styles.heroLink} data-no-transition><Gift size={15} aria-hidden="true" /> دو هدیهٔ رایگان این طرح را ببینید <ChevronDown size={15} aria-hidden="true" /></a>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="salon-problems-title">
        <div className={styles.container}>
          <span className={styles.eyebrow}>آشنا نیست؟</span>
          <h2 id="salon-problems-title">کار شما خوب است؛ اما مشتری، فقط ویترین کارتان را می‌بیند</h2>
          <div className={styles.problemGroups}>
            <ProblemGroup icon={Smartphone} title="با کاتالوگ دیجیتال حل می‌شود" items={catalogProblems.map((problem) => problem.statement)} />
            <ProblemGroup icon={Palette} title="با هویت بصری حل می‌شود" items={identityProblems.map((problem) => problem.statement)} />
          </div>
          <a href="#salon-apply" className={styles.inlineCta} data-no-transition>سالن من چند تا از این‌ها را دارد <ArrowLeft size={16} aria-hidden="true" /></a>
        </div>
      </section>

      <section id="salon-gifts" className={`${styles.section} ${styles.sectionSoft}`} aria-labelledby="salon-gifts-title">
        <div className={styles.container}>
          <span className={styles.eyebrow}>هدیهٔ طرح</span>
          <h2 id="salon-gifts-title">دو هدیهٔ رایگان برای سالن شما</h2>
          <div className={styles.gifts}>
            {gifts.map(({ id, icon: Icon, title, includes }, index) => (
              <article key={id} className={styles.gift} data-tone={id}>
                <div className={styles.giftMain}>
                  <div className={styles.giftTop}>
                    <span className={styles.giftIcon}><Icon size={24} aria-hidden="true" /></span>
                    <span className={styles.giftBadge}><Gift size={14} aria-hidden="true" /> هدیهٔ {index === 0 ? "اول" : "دوم"}</span>
                  </div>
                  <h3>{title}</h3>
                  <ul className={styles.giftIncludes}>
                    {includes.map((item) => <li key={item}><Check size={13} aria-hidden="true" /> {item}</li>)}
                  </ul>
                </div>
                <div className={styles.giftStub}>
                  <strong>رایگان</strong>
                </div>
              </article>
            ))}
          </div>
          <h3 className={styles.studioTitle}>خودتان امتحان کنید: سالن شما با لوگو، کاتالوگ و نوبت‌دهی هماهنگ</h3>
          <SalonStudio salonName={salonName} onSalonNameChange={setSalonName} />
          <p className={styles.studioServiceLink}>
            اگر به‌جای دمو، سامانه کامل می‌خواهید،{" "}
            <Link href="/services/online-appointment-system">طراحی سایت نوبت‌دهی در مشهد</Link>
            {" "}یا{" "}
            <Link href="/blog/mashhad-appointment-website-design">راهنمای محلی نوبت‌دهی</Link>
            {" "}را ببینید.
          </p>
          <a href="#salon-apply" className={styles.ctaStudio} data-no-transition>
            <Sparkles size={17} aria-hidden="true" />
            <span>همین را برای {salonName.trim() ? `«${salonName.trim()}»` : "سالنم"} رایگان می‌خواهم</span>
            <span className={styles.ctaStudioArrow} aria-hidden="true"><ArrowLeft size={16} /></span>
          </a>
        </div>
      </section>

      <section ref={applyRef} id="salon-apply" className={`${styles.section} ${styles.applySection}`} aria-labelledby="salon-apply-title">
        <div className={styles.container}>
          <span className={styles.eyebrow}>ثبت درخواست</span>
          <h2 id="salon-apply-title">تست بدهید و جایگاه رایگان را رزرو کنید</h2>
          <p className={styles.lead}>برای انتخاب {formatPersianNumber(CAMPAIGN_CAPACITY)} سالن باید سالن شما را بشناسیم؛ برای همین چند سؤال کوتاه می‌پرسیم.</p>
          <SalonApplication salonName={salonName} onSalonNameChange={setSalonName} />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="salon-faq-title">
        <div className={styles.container}>
          <span className={styles.eyebrow}>سؤال‌های رایج</span>
          <h2 id="salon-faq-title">قبل از ثبت درخواست بدانید</h2>
          <FAQAccordion items={salonFaq} />
        </div>
      </section>

      <section ref={finalRef} className={styles.final} aria-labelledby="salon-final-title">
        <div className={styles.container}>
          <h2 id="salon-final-title">{formatPersianNumber(CAMPAIGN_CAPACITY)} جایگاه، {formatPersianNumber(CAMPAIGN_CAPACITY)} سالن. یکی‌اش می‌تواند مال شما باشد.</h2>
          <a href="#salon-apply" className={styles.ctaPrimary} data-no-transition>ثبت درخواست طرح رایگان <ArrowLeft size={18} aria-hidden="true" /></a>
          {phone ? (
            <a href={phone.href} data-ga-location="industry_page" className={styles.ctaGhost}><Phone size={18} aria-hidden="true" /> سؤال دارید؟ تماس با <bdi dir="ltr">{phone.value}</bdi></a>
          ) : null}
          {hours ? <small>ساعت پاسخ‌گویی: {hours}</small> : null}
    </div>
      </section>

      <div className={`${styles.sticky} ${stickyVisible ? styles.stickyOn : ""}`} aria-hidden={!stickyVisible}>
        <span><strong>طرح رایگان {formatPersianNumber(CAMPAIGN_CAPACITY)} سالن</strong><small>کاتالوگ + هویت بصری</small></span>
        <a href="#salon-apply" className={styles.ctaPrimary} data-no-transition tabIndex={stickyVisible ? 0 : -1}>رزرو جایگاه</a>
      </div>
    </div>
  );
}

function ProblemGroup({ icon: Icon, title, items }: { icon: typeof Smartphone; title: string; items: string[] }) {
  return (
    <div className={styles.problemGroup}>
      <h3><Icon size={18} aria-hidden="true" /> {title}</h3>
      <ul>
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}
