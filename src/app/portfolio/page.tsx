import { Suspense } from "react";
import { CardGridSkeleton, FilterBarSkeleton } from "@/components/pages/skeletons";
import { PageHero } from "@/components/pages/page-hero";
import { PortfolioCard } from "@/components/portfolio/portfolio-card";
import { CTASection } from "@/components/ui/cta-section";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterBar, type FilterChip } from "@/components/ui/filter-bar";
import { getCategories, getPortfolioProjects } from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { buildFilterHref, readStringParam } from "@/lib/search-params";
import { toPersianDigits } from "@/lib/format";

export const metadata = createPageMetadata({
  title: "نمونه‌کارها",
  description:
    "نمونه‌کارهای نمایشی پارس نگار: ساختار پروژه، مسئله، راهکار و خروجی‌ها در حوزه‌های برند، چاپ، وب و سیستم‌های کسب‌وکار.",
  path: "/portfolio",
});

export default function PortfolioPage(props: PageProps<"/portfolio">) {
  return (
    <>
      <PageHero
        imageSrc="/images/covers/pages/portfolio.webp"
        eyebrow="نمونه‌کارها"
        title="پروژه‌ها را از نزدیک ببینید"
        description="این نمونه‌کارها نمایشی و برچسب‌گذاری‌شده هستند و برای نشان دادن ساختار کار — از مسئله تا خروجی — تهیه شده‌اند. نمونه‌کارهای واقعی پس از راه‌اندازی جایگزین می‌شوند."
      />
      <section className="py-10 md:py-14">
        <Container>
          <Suspense
            fallback={
              <div className="flex flex-col gap-8">
                <FilterBarSkeleton />
                <CardGridSkeleton count={6} />
              </div>
            }
          >
            <PortfolioExplorer searchParams={props.searchParams} />
          </Suspense>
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

async function PortfolioExplorer({
  searchParams,
}: Pick<PageProps<"/portfolio">, "searchParams">) {
  const params = await searchParams;
  const activeCategory = readStringParam(params.category);

  const [categories, projects] = await Promise.all([
    getCategories(),
    getPortfolioProjects(),
  ]);

  const activeCategoryRecord = categories.find(
    (category) => category.slug === activeCategory,
  );

  const filtered = activeCategoryRecord
    ? projects.filter(
        (project) => project.categorySlug === activeCategoryRecord.slug,
      )
    : projects;

  const chips: FilterChip[] = [
    {
      label: "همه پروژه‌ها",
      href: buildFilterHref("/portfolio", {}, { category: undefined }),
      active: !activeCategoryRecord,
    },
    ...categories.map((category) => ({
      label: category.shortTitle,
      href: buildFilterHref("/portfolio", {}, { category: category.slug }),
      active: activeCategoryRecord?.slug === category.slug,
    })),
  ];

  const categoryTitles = Object.fromEntries(
    categories.map((category) => [category.slug, category.title]),
  );

  return (
    <div className="flex flex-col gap-8">
      <FilterBar
        chipsLabel="فیلتر حوزه"
        chips={chips}
        resultSummary={
          activeCategoryRecord
            ? `${toPersianDigits(filtered.length)} پروژه در حوزه «${activeCategoryRecord.shortTitle}»`
            : `${toPersianDigits(filtered.length)} پروژه نمایشی در دسترس است`
        }
      />

      {filtered.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <PortfolioCard
              key={project.id}
              project={project}
              categoryTitle={categoryTitles[project.categorySlug]}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="پروژه‌ای در این حوزه ثبت نشده"
          description="این بخش نمایشی است و ممکن است همه حوزه‌ها نمونه‌کار نداشته باشند. می‌توانید همه پروژه‌ها را ببینید."
          action={{ label: "نمایش همه پروژه‌ها", href: "/portfolio" }}
        />
      )}
    </div>
  );
}
