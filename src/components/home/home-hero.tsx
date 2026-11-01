import Link from "next/link";
import { ArrowLeft, MessageSquareText } from "lucide-react";
import { HomeHeroCarousel } from "@/components/home/home-hero-carousel";
import { Container } from "@/components/ui/container";
import { toPersianDigits } from "@/lib/format";
import styles from "./home.module.css";

export function HomeHero({ serviceCount, categoryCount, services, siteText }: { serviceCount: number; categoryCount: number; services: { slug: string; title: string; summary: string }[]; siteText: { tagline: string; supportingTagline: string; description: string } }) {
  const [firstLine, ...rest] = siteText.tagline.split("،");
  const accentLine = rest.join("،").trim();
  return (
    <section className={styles.hero}>
      <span className={styles.cornerFold} aria-hidden="true" />
      <Container>
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}><span aria-hidden="true" />تحلیل نیاز، راهکار و اجرا در یک مسیر واحد</p>
            <h1 className={styles.heroTitle}>
              {accentLine ? <>
                <span className={styles.heroTitleLine}>{firstLine}،</span>
                <span className={styles.heroTitleAccent}>
                  {accentLine}
                  <svg viewBox="0 0 220 18" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M4 13C48 5 118 3 216 9" />
                  </svg>
                </span>
              </> : firstLine}
            </h1>
            <p className={styles.heroLead}>{siteText.supportingTagline}</p>
            <p className={styles.heroDescription}>{siteText.description}</p>
            <div className={styles.heroActions}>
              <Link href="/services" className={styles.heroPrimary}>
                مشاهده خدمات
                <span aria-hidden="true"><ArrowLeft size={17} /></span>
              </Link>
              <Link href="/consultation" className={styles.heroSecondary}>
                <MessageSquareText size={17} aria-hidden="true" />
                شرح نیاز کسب‌وکار
              </Link>
            </div>
            <dl className={styles.heroStats}>
              <div><dt>حوزه خدمت</dt><dd>{toPersianDigits(categoryCount)}</dd></div>
              <div><dt>خدمت تخصصی</dt><dd>{toPersianDigits(serviceCount)}</dd></div>
              <div><dt>نقطه ارتباط</dt><dd>یک نفر</dd></div>
            </dl>
          </div>
          <HomeHeroCarousel services={services} />
        </div>
      </Container>
    </section>
  );
}
