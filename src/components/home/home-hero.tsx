import { ArrowLeft } from "lucide-react";
import { HomeHeroCarousel } from "@/components/home/home-hero-carousel";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { toPersianDigits } from "@/lib/format";
import styles from "./home.module.css";

export function HomeHero({ serviceCount, categoryCount, services, siteText }: { serviceCount: number; categoryCount: number; services: { slug: string; title: string; summary: string }[]; siteText: { tagline: string; supportingTagline: string; description: string } }) {
  const [firstLine, ...rest] = siteText.tagline.split("،");
  return (
    <section className={styles.hero}>
      <span className={styles.cornerFold} aria-hidden="true" />
      <Container>
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}><span aria-hidden="true" />تحلیل نیاز، راهکار و اجرا در یک مسیر واحد</p>
            <h1 className={styles.heroTitle}>{rest.length ? <>{firstLine}،<br /><span>{rest.join("،").trim()}</span></> : firstLine}</h1>
            <p className={styles.heroDescription}>
              {siteText.supportingTagline} — {siteText.description}
            </p>
            <div className={styles.heroActions}>
              <ButtonLink href="/services" size="lg">مشاهده خدمات<ArrowLeft className="size-4.5" aria-hidden="true" /></ButtonLink>
              <ButtonLink href="/consultation" variant="secondary" size="lg">شرح نیاز کسب‌وکار</ButtonLink>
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
