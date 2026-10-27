import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ClipboardList, Handshake, Lightbulb, Wrench } from "lucide-react";
import { BrandMark } from "@/components/ui/brand-logo";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/data/site-config";
import { toPersianDigits } from "@/lib/format";
import styles from "./home.module.css";

const journeySteps = [
  { icon: Lightbulb, title: "نیاز خود را می‌گویید", description: "لازم نیست راهکار دقیق را بدانید؛ فقط وضعیت فعلی را توضیح دهید." },
  { icon: ClipboardList, title: "نیاز بررسی می‌شود", description: "هدف، اولویت و بودجه شما بررسی و راهکار متناسب پیشنهاد می‌شود." },
  { icon: Handshake, title: "دامنه کار مشخص می‌شود", description: "پیش از شروع، هزینه، زمان‌بندی و اقلام تحویلی روشن می‌شود." },
  { icon: Wrench, title: "اجرا و تحویل هماهنگ", description: "همه بخش‌ها با یک نقطه ارتباط پیش می‌روند و تحویل می‌شوند." },
];

export function HomeHero({ serviceCount, categoryCount }: { serviceCount: number; categoryCount: number }) {
  const [firstLine, ...rest] = siteConfig.tagline.split("،");
  return (
    <section className={styles.hero}>
      <span className={styles.cornerFold} aria-hidden="true" />
      <Container>
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}><span aria-hidden="true" />تحلیل نیاز، راهکار و اجرا در یک مسیر واحد</p>
            <h1 className={styles.heroTitle}>{firstLine}،<br /><span>{rest.join("،").trim()}</span></h1>
            <p className={styles.heroDescription}>
              {siteConfig.supportingTagline} — خدمات طراحی، چاپ، وب و سیستم‌های کسب‌وکار، بدون نیاز به هماهنگی با چند تأمین‌کننده جدا.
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
          <div className={styles.heroVisual}>
            <span className={styles.visualFold} aria-hidden="true" />
            <div className={styles.heroImage}>
              <Image
                src="/images/home/brand-studio.webp"
                width={1448}
                height={1086}
                alt="ترکیب اقلام هویت بصری و چاپی آبی‌وسفید در کنار لپ‌تاپ و موبایل؛ تصویر مفهومی خدمات پارس نگار"
                sizes="(max-width: 767px) 100vw, (max-width: 1023px) 85vw, (max-width: 1152px) 50vw, 540px"
                preload
              />
            </div>
            <div className={styles.visualLabel} aria-hidden="true"><span className={styles.labelMark}><BrandMark className="h-8 w-7" /></span><span>طراحی، چاپ و فناوری<span>در یک مسیر هماهنگ</span></span></div>
            <div className={styles.visualDots} aria-hidden="true"><i /><i /><i /><i /></div>
          </div>
        </div>
        <div className={styles.journey}>
          <div className={styles.journeyHeading}>
            <div><h2>مسیر همکاری با پارس نگار</h2><p>از اولین تماس تا تحویل، چهار مرحله روشن.</p></div>
            <Link href="/process">مشاهده فرایند کامل همکاری<ArrowLeft size={16} aria-hidden="true" /></Link>
          </div>
          <ol className={styles.journeySteps}>
            {journeySteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <li key={step.title}>
                  <div className={styles.stepTop}>
                    <Icon size={22} aria-hidden="true" />
                    <span aria-hidden="true">{toPersianDigits(index + 1).padStart(2, "۰")}</span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </Container>
    </section>
  );
}
