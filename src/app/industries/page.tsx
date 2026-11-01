import { Layers, SlidersHorizontal, Target } from "lucide-react";
import { IndustryFeatureCard } from "@/components/industries/industry-feature-card";
import styles from "@/components/industries/industries.module.css";
import { PageHero } from "@/components/pages/page-hero";
import { CTASection } from "@/components/ui/cta-section";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getIndustries, getServices } from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "حوزه‌های فعالیت",
  description:
    "راهکارهای پارس نگار برای آژانس‌های املاک و سالن‌های زیبایی؛ از هویت بصری و چاپ تا وب‌سایت و مدیریت ارتباط با مشتری.",
  path: "/industries",
});

const reasons = [
  { icon: Target, title: "شروع از چالش‌های واقعی", text: "پیشنهادها از مشکلاتی شروع می‌شوند که در همان حوزه بیشتر تکرار می‌شوند، نه از یک فهرست کلی خدمات." },
  { icon: Layers, title: "ترکیب هماهنگ خدمات", text: "برند، چاپ، وب و سیستم‌ها کنار هم چیده می‌شوند تا خروجی‌ها یک چهره و یک مسیر داشته باشند." },
  { icon: SlidersHorizontal, title: "قابل تنظیم برای شما", text: "پیشنهاد هر حوزه نقطهٔ شروع است؛ بر اساس اندازه، بودجه و هدف کسب‌وکار شما دقیق‌تر می‌شود." },
];

export default async function IndustriesPage() {
  const [industries, services] = await Promise.all([getIndustries(), getServices()]);
  const serviceTitles = new Map(services.map((service) => [service.slug, service.title]));

  return (
    <>
      <PageHero
        imageSrc="/images/covers/pages/industries-final.webp"
        imageQuality={90}
        eyebrow="حوزه‌های فعالیت"
        title={"هر کسب‌وکار،\nچالش‌های خودش را دارد"}
        description="حوزهٔ کاری خود را انتخاب کنید تا چالش‌های رایج آن، خدمات پیشنهادی و مسیر شروع را یک‌جا ببینید."
      />

      <section className={styles.section}>
        <Container>
          <SectionHeading
            eyebrow="انتخاب حوزه"
            title="حوزه خود را انتخاب کنید"
            description="اگر حوزه شما در این فهرست نیست، نگران نباشید؛ خدمات ما به حوزه خاصی محدود نیست و از فرم مشاوره می‌توانید نیاز خود را ثبت کنید."          />
          <div className={styles.grid}>
            {industries.map((industry, index) => (
              <IndustryFeatureCard
                key={industry.id}
                industry={industry}
                index={index}
                serviceTitles={industry.recommendedServiceSlugs.flatMap((slug) => serviceTitles.get(slug) ?? [])}
              />
            ))}
          </div>
        </Container>
      </section>

      <section className={`${styles.section} ${styles.sectionFlush}`}>
        <Container>
          <div className={styles.why}>
            <span className={styles.whyEyebrow}>چرا راهکار حوزه‌محور؟</span>
            <h2>به‌جای سفارش‌های پراکنده، مسیری که برای کسب‌وکار شما چیده شده</h2>
            <div className={styles.whyGrid}>
              {reasons.map(({ icon: Icon, title, text }) => (
                <div key={title} className={styles.whyItem}>
                  <span className={styles.whyIcon}><Icon size={20} aria-hidden="true" /></span>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <CTASection
        title="حوزه شما در فهرست نیست؟"
        description="نیاز کسب‌وکار خود را توضیح دهید؛ پیشنهاد متناسب با همان حوزه و شرایط شما آماده می‌شود."
        primaryAction={{ label: "ثبت درخواست پروژه", href: "/request" }}
        secondaryAction={{ label: "درخواست مشاوره", href: "/consultation" }}
      />
    </>
  );
}
