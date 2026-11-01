import { PageHero } from "@/components/pages/page-hero";
import { PortfolioCard } from "@/components/portfolio/portfolio-card";
import { CTASection } from "@/components/ui/cta-section";
import { Container } from "@/components/ui/container";
import { getCategories, getPortfolioProjects } from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "نمونه‌کارها",
  description:
    "نمونه‌کارهای واقعی پارس نگار در طراحی هویت بصری، چاپ، وب و سیستم‌های کسب‌وکار؛ با حذف اطلاعات هویتی برای حفظ حریم مشتریان.",
  path: "/portfolio",
});

export default async function PortfolioPage() {
  const [categories, projects] = await Promise.all([
    getCategories(),
    getPortfolioProjects(),
  ]);
  const categoryTitles = Object.fromEntries(
    categories.map((category) => [category.slug, category.title]),
  );

  return (
    <>
      <PageHero
        imageSrc="/images/covers/pages/portfolio.webp"
        eyebrow="نمونه‌کارها"
        title="پروژه‌ها را از نزدیک ببینید"
        description="مروری بر پروژه‌های واقعی پارس نگار؛ اطلاعات هویتی و بعضی جزئیات تصویری برای حفظ حقوق و حریم مشتریان تغییر داده شده‌اند."
      />
      <section className="py-10 md:py-14">
        <Container>
          <p className="mb-7 rounded-2xl border border-blue-100 bg-blue-50/70 px-5 py-4 text-sm leading-7 text-slate-700">
            برای حفظ حقوق و حریم مشتریان، نام‌ها و اطلاعات شناسایی حذف یا تغییر داده شده‌اند و تصاویر بعضی پروژه‌ها بازسازی شده‌اند؛ اصل پروژه‌ها واقعی است.
          </p>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <PortfolioCard
                key={project.id}
                project={project}
                categoryTitle={categoryTitles[project.categorySlug]}
              />
            ))}
          </div>
        </Container>
      </section>
      <CTASection
        title="پروژه شما می‌تواند نمونه‌کار بعدی باشد"
        description="نیاز خود را ثبت کنید تا مسیر اجرای پروژه و برآورد آن برای شما مشخص شود."
        primaryAction={{ label: "ثبت درخواست پروژه", href: "/request" }}
        secondaryAction={{ label: "درخواست مشاوره", href: "/consultation" }}
      />
    </>
  );
}
