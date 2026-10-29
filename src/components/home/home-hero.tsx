import Link from "next/link";
import { ArrowLeft, ClipboardList, Handshake, Lightbulb, Wrench } from "lucide-react";
import { HomeHeroCarousel } from "@/components/home/home-hero-carousel";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { toPersianDigits } from "@/lib/format";
import styles from "./home.module.css";

const journeySteps = [
  { icon: Lightbulb, title: "نیازتان را می‌گویید", description: "از مسئله و چیزی که می‌خواهید بهتر شود بگویید؛ لازم نیست راهکار را از قبل بدانید.", result: "شروع با یک توضیح کوتاه" },
  { icon: ClipboardList, title: "نیاز را بررسی می‌کنیم", description: "هدف، اولویت و بودجه را بررسی می‌کنیم و راهکار متناسب با شرایطتان پیشنهاد می‌دهیم.", result: "پیشنهاد متناسب با شرایط شما" },
  { icon: Handshake, title: "درباره دامنه و هزینه توافق می‌کنیم", description: "پیش از شروع، کارهای موردنیاز، زمان‌بندی، هزینه و اقلام تحویلی را با هم مشخص می‌کنیم.", result: "توافق روشن پیش از شروع" },
  { icon: Wrench, title: "اجرا و تحویل را هماهنگ پیش می‌بریم", description: "با یک نقطه ارتباط، اجرای کار و تحویل خروجی‌ها را تا پایان هماهنگ می‌کنیم.", result: "تحویل طبق برنامه و توافق" },
];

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
        <div className={styles.journey}>
          <div className={styles.journeyHeading}>
            <div>
              <p className={styles.journeyEyebrow}>همراهی قدم‌به‌قدم</p>
              <h2>مسیر همکاری با پارس نگار</h2>
              <p>از اولین تماس تا تحویل، چهار مرحله روشن؛ در هر قدم می‌دانید چه اتفاقی می‌افتد.</p>
            </div>
            <Link href="/process">مشاهده فرایند کامل همکاری<ArrowLeft size={16} aria-hidden="true" /></Link>
          </div>
          <ol className={styles.journeySteps} aria-label="چهار مرحله مسیر همکاری">
            {journeySteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <li key={step.title}>
                  <div className={styles.stepTop}>
                    <span className={styles.stepNumber} aria-hidden="true">{toPersianDigits(index + 1).padStart(2, "۰")}</span>
                    <span className={styles.stepIcon}><Icon size={20} aria-hidden="true" /></span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                  <span className={styles.stepResult}>{step.result}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </Container>
    </section>
  );
}
