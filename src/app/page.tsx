import { ArrowLeft } from "lucide-react";
import { ArticleCard } from "@/components/blog/article-card";
import { HomeHero } from "@/components/home/home-hero";
import { HomeServices } from "@/components/home/home-services";
import { HomeProcess } from "@/components/home/home-process";
import styles from "@/components/home/home.module.css";
import { NeedsGrid } from "@/components/home/needs-grid";
import { WhyUsGrid } from "@/components/home/why-us-grid";
import { IndustryCard } from "@/components/industries/industry-card";
import { PackageCard } from "@/components/packages/package-card";
import { PortfolioCard } from "@/components/portfolio/portfolio-card";
import { ServiceCard } from "@/components/services/service-card";
import { CTASection } from "@/components/ui/cta-section";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  getArticles,
  getCategories,
  getFeaturedPackages,
  getFeaturedPortfolioProjects,
  getManagedSiteText,
  getIndustries,
  getProcessSteps,
  getServices,
} from "@/lib/data";
import { ButtonLink } from "@/components/ui/button";

export default async function HomePage() {
  const [
    categories,
    services,
    featuredPackages,
    processSteps,
    portfolioProjects,
    industries,
    articles,
    siteText,
  ] = await Promise.all([
    getCategories(),
    getServices(),
    getFeaturedPackages(),
    getProcessSteps(),
    getFeaturedPortfolioProjects(),
    getIndustries(),
    getArticles(),
    getManagedSiteText(),
  ]);

  const serviceCountByCategory = categories.map((category) => ({
    category,
    count: services.filter((service) => service.categorySlug === category.slug).length,
  }));

  const highlightedServices = services.filter((service) => service.featured).slice(0, 3);
  const heroServices = services
    .filter((service) => [
      "logo-design",
      "visual-identity",
      "business-card-print",
      "flyer-brochure-print",
      "service-business-website",
      "customer-management",
    ].includes(service.slug))
    .map(({ slug, title, summary }) => ({ slug, title, summary }));
  const latestArticles = articles.slice(0, 3);
  const categoryTitles = Object.fromEntries(
    categories.map((category) => [category.slug, category.title]),
  );

  return (
    <div className={styles.page}>
      <HomeHero serviceCount={services.length} categoryCount={categories.length} services={heroServices} siteText={siteText} />

      <section className={styles.section}>
        <Container>
          <SectionHeading
            eyebrow="حوزه‌های خدمت"
            title="چهار مسیر که با هم یک راهکار کامل می‌سازند"
            description="هر مسیر به‌تنهایی هم قابل سفارش است؛ اما وقتی با هم چیده شوند، کسب‌وکار شما یک چهره و یک مسیر منسجم دارد."
            action={{ label: "مشاهده همه خدمات", href: "/services" }}
          />
          <HomeServices items={serviceCountByCategory} />
        </Container>
      </section>

      <section className={`${styles.section} ${styles.needsSection}`}>
        <Container className={styles.needsLayout}>
          <SectionHeading
            className={styles.needsIntro}
            eyebrow="از کجا شروع کنم؟"
            title="اگر با یکی از این موقعیت‌ها روبه‌رو هستید، نقطه شروع را ببینید"
            description="لازم نیست از قبل بدانید چه خدمتی لازم دارید؛ از نزدیک‌ترین مشکل خود شروع کنید."
            action={{ label: "مطمئن نیستم؛ مشورت می‌خواهم", href: "/consultation" }}
          />
          <NeedsGrid />
        </Container>
      </section>

      <section className={`${styles.section} ${styles.packages}`}>
        <Container>
          <SectionHeading
            eyebrow="بسته‌های خدمت"
            title="بسته‌های آماده بر اساس نیاز، نه فقط فهرست خدمات"
            description="بسته‌ها ترکیبی از خدمات مرتبط هستند تا به‌جای سفارش‌های پراکنده، مسیر مشخصی را شروع کنید."
            action={{ label: "مشاهده همه بسته‌ها", href: "/packages" }}
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {featuredPackages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        </Container>
      </section>

      <section className={`${styles.section} ${styles.processSection}`}>
        <Container>
          <SectionHeading
            eyebrow="فرایند همکاری"
            title="مسیر روشن از ثبت درخواست تا تحویل"
            description="در هر مرحله می‌دانید چه اتفاقی می‌افتد، چه چیزی تحویل می‌گیرید و نقش شما چیست."
            action={{ label: "جزئیات فرایند هفت‌مرحله‌ای", href: "/process" }}
          />
          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
            <HomeProcess steps={processSteps} />
            <div className={styles.featuredServices}>
              <SectionHeading
                as="h3"
                title="چند خدمت که بیشترین شروع از آن‌ها اتفاق می‌افتد"
                className="mb-6"
              />
              <div className="grid gap-5">
                {highlightedServices.map((service) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    categoryTitle={categoryTitles[service.categorySlug]}
                  />
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className={`${styles.section} ${styles.portfolio}`}>
        <Container>
          <SectionHeading
            eyebrow="نمونه‌کارها"
            title="پروژه‌های نمایشی؛ برای اینکه ساختار کار را ببینید"
            description="این نمونه‌ها وضعیت ساختگی و برچسب‌گذاری‌شده هستند و ادعای کار برای مشتری واقعی ندارند. هدف، نمایش مسیر و خروجی هر پروژه است."
            action={{ label: "مشاهده همه نمونه‌کارها", href: "/portfolio" }}
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {portfolioProjects.map((project) => (
              <PortfolioCard
                key={project.id}
                project={project}
                categoryTitle={categoryTitles[project.categorySlug]}
              />
            ))}
          </div>
        </Container>
      </section>

      <section className={`${styles.section} ${styles.whySection}`}>
        <Container>
          <SectionHeading
            eyebrow="چرا پارس نگار"
            title="هماهنگی کامل، از نیازسنجی تا تحویل"
            description="به‌جای هماهنگی چند تأمین‌کننده، یک نقطه ارتباط دارید و خروجی‌ها با هم هماهنگ تحویل داده می‌شوند."
            action={{ label: "درباره پارس نگار", href: "/about" }}
          />
          <WhyUsGrid />
        </Container>
      </section>

      <section className={`${styles.section} ${styles.industries}`}>
        <Container>
          <SectionHeading
            eyebrow="حوزه‌های فعالیت"
            title="آشناترین حوزه را انتخاب کنید"
            description="برای هر حوزه، چالش‌های رایج و خدمات مناسب آن بررسی شده است."
            action={{ label: "مشاهده همه حوزه‌ها", href: "/industries" }}
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {industries.map((industry) => (
              <IndustryCard key={industry.id} industry={industry} />
            ))}
            <div className="flex items-center justify-center rounded-xl border border-dashed border-border-strong bg-muted/40 p-6">
              <div className="text-center">
                <p className="text-sm font-semibold text-foreground">
                  حوزه شما در فهرست نیست؟
                </p>
                <p className="mt-1 text-xs leading-6 text-secondary-foreground">
                  نیاز خود را ثبت کنید؛ راهکار متناسب پیشنهاد می‌شود.
                </p>
                <ButtonLink href="/consultation" variant="secondary" size="sm" className="mt-4">
                  ثبت نیاز
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <CTASection
        className={styles.homeCta}
        title="راهکار مناسب کسب‌وکار شما از یک جلسه کوتاه شروع می‌شود"
        description="نیاز خود را توضیح دهید؛ پس از بررسی، مسیر پیشنهادی، برآورد هزینه و زمان‌بندی را دریافت می‌کنید."
        primaryAction={{ label: "ثبت درخواست پروژه", href: "/request" }}
        secondaryAction={{ label: "درخواست مشاوره اولیه", href: "/consultation" }}
        note="پیرامون شرایط و هزینه خدمات، پیش از شروع همکاری برآورد شفاف ارائه می‌شود."
      />

      <section className={`${styles.section} ${styles.articles}`}>
        <Container>
          <SectionHeading
            eyebrow="مجله پارس نگار"
            title="راهنمای عملی برای کسب‌وکارهای در حال رشد"
            description="مقالات کوتاه درباره برند، چاپ، وب و بهبود فرایندها؛ با زبان ساده و مثال‌های محلی."
            action={{ label: "مشاهده همه مقالات", href: "/blog" }}
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {latestArticles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
