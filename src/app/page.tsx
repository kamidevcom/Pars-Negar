import { ArrowLeft } from "lucide-react";
import { ArticleCard } from "@/components/blog/article-card";
import { HomeHero } from "@/components/home/home-hero";
import { HomeServices } from "@/components/home/home-services";
import { PopularServicesCarousel } from "@/components/home/popular-services-carousel";
import styles from "@/components/home/home.module.css";
import { NeedsGrid } from "@/components/home/needs-grid";
import { WhyUsGrid } from "@/components/home/why-us-grid";
import { IndustryCard } from "@/components/industries/industry-card";
import { PackageCard } from "@/components/packages/package-card";
import { PortfolioCard } from "@/components/portfolio/portfolio-card";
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
  getServices,
} from "@/lib/data";
import { ButtonLink } from "@/components/ui/button";

export default async function HomePage() {
  const [
    categories,
    services,
    featuredPackages,
    portfolioProjects,
    industries,
    articles,
    siteText,
  ] = await Promise.all([
    getCategories(),
    getServices(),
    getFeaturedPackages(),
    getFeaturedPortfolioProjects(),
    getIndustries(),
    getArticles(),
    getManagedSiteText(),
  ]);

  const serviceCountByCategory = categories.map((category) => ({
    category,
    count: services.filter((service) => service.categorySlug === category.slug).length,
  }));

  const popularServiceSlugs = [
    "logo-design",
    "business-card-print",
    "corporate-website",
    "online-appointment-system",
    "visual-identity",
    "service-business-website",
    "landing-page",
    "flyer-brochure-print",
    "ecommerce-website",
    "customer-management",
  ];
  const popularServices = popularServiceSlugs.flatMap((slug) => {
    const service = services.find((item) => item.slug === slug);
    return service ? [service] : [];
  });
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

      <PopularServicesCarousel services={popularServices} />

      <section className={`${styles.section} ${styles.categoriesBand}`}>
        <Container>
          <SectionHeading
            className={styles.heading}
            eyebrow="حوزه‌های خدمت"
            title="چهار حوزه، یک راهکار منسجم"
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
            className={styles.heading}
            eyebrow="بسته‌های خدمت"
            title="بسته‌های آماده بر اساس نیاز، نه فقط فهرست خدمات"
            description="بسته‌ها ترکیبی از خدمات مرتبط هستند تا به‌جای سفارش‌های پراکنده، مسیر مشخصی را شروع کنید."
            action={{ label: "مشاهده همه بسته‌ها", href: "/packages" }}
          />
          <div className={styles.packageGrid}>
            {featuredPackages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        </Container>
      </section>

      <section className={`${styles.section} ${styles.portfolio}`}>
        <Container>
          <SectionHeading
            className={styles.heading}
            eyebrow="نمونه‌کارها"
            title="پروژه‌های نمایشی؛ برای اینکه ساختار کار را ببینید"
            description="چند پروژه واقعی در طراحی، چاپ، وب و سیستم‌های کسب‌وکار؛ اطلاعات هویتی برای حفظ حریم مشتریان حذف یا تغییر داده شده است."
            action={{ label: "مشاهده همه نمونه‌کارها", href: "/portfolio" }}
          />
          <div className={styles.portfolioGrid}>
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
            className={styles.heading}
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
          <div className={styles.industryShowcase}>
            <SectionHeading
              className={styles.heading}
              eyebrow="حوزه‌های فعالیت"
              title="راهکار متناسب با دنیای کسب‌وکار شما"
              description="حوزهٔ فعالیتتان را انتخاب کنید تا چالش‌های رایج و خدمات مناسب آن را ببینید."
              action={{ label: "مشاهده همه حوزه‌ها", href: "/industries" }}
            />
            <div className={styles.industryGrid}>
              {industries.map((industry) => (
                <IndustryCard key={industry.id} industry={industry} className={styles.industryTile} />
              ))}
              <div className={styles.industryPrompt}>
                <span className={styles.industryPromptMark} aria-hidden="true">؟</span>
                <p>حوزهٔ شما در فهرست نیست؟</p>
                <span>نیازتان را بگویید تا راهکار مناسب پیشنهاد شود.</span>
                <ButtonLink href="/consultation" variant="secondary" size="sm">
                  شرح نیاز کسب‌وکار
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
            className={styles.heading}
            eyebrow="مجله پارس نگار"
            title="راهنمای عملی برای کسب‌وکارهای در حال رشد"
            description="مقالات کوتاه درباره برند، چاپ، وب و بهبود فرایندها؛ با زبان ساده و مثال‌های محلی."
            action={{ label: "مشاهده همه مقالات", href: "/blog" }}
          />
          <div className={styles.articleGrid}>
            {latestArticles.map((article, index) => (
              <ArticleCard
                key={article.id}
                article={article}
                variant={index === 0 ? "featured" : "default"}
              />
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
