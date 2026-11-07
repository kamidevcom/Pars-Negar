import { Suspense } from "react";
import { ArticleCard } from "@/components/blog/article-card";
import { CardGridSkeleton, FilterBarSkeleton } from "@/components/pages/skeletons";
import { PageHero } from "@/components/pages/page-hero";
import { CTASection } from "@/components/ui/cta-section";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterBar, type FilterChip } from "@/components/ui/filter-bar";
import { getArticleCategoryNames, getArticles } from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { buildFilterHref, readStringParam } from "@/lib/search-params";
import { toPersianDigits } from "@/lib/format";
import type { Metadata } from "next";

const blogDescription =
  "مقالات راهنمای پارس نگار درباره برند و هویت بصری، چاپ، وب‌سایت و سیستم‌های کسب‌وکار — با زبان ساده برای کسب‌وکارهای در حال رشد.";

export async function generateMetadata({
  searchParams,
}: Pick<PageProps<"/blog">, "searchParams">): Promise<Metadata> {
  const params = await searchParams;
  const hasCategoryFilter = Boolean(readStringParam(params.category));

  return createPageMetadata({
    title: "مجله کسب‌وکار",
    description: blogDescription,
    path: "/blog",
    robots: hasCategoryFilter ? { index: false, follow: true } : undefined,
  });
}

export default function BlogPage(props: PageProps<"/blog">) {
  return (
    <>
      <PageHero
        imageSrc="/images/covers/photos/website.webp"
        eyebrow="مجله پارس نگار"
        title="راهنمای عملی برای برند و کسب‌وکار شما"
        description="راهنماهای عملی درباره برند، چاپ، وب‌سایت و سیستم‌های کسب‌وکار — نوشته‌شده برای تصمیم‌گیری بهتر صاحبان کسب‌وکارهای در حال رشد."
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
            <BlogExplorer searchParams={props.searchParams} />
          </Suspense>
        </Container>
      </section>
      <CTASection
        title="نکته‌ای برای اجرا لازم دارید؟"
        description="اگر بعد از مطالعه به این نتیجه رسیدید که کسب‌وکارتان به کمک تخصصی نیاز دارد، نیاز خود را ثبت کنید."
        primaryAction={{ label: "درخواست مشاوره", href: "/consultation" }}
        secondaryAction={{ label: "مشاهده خدمات", href: "/services" }}
      />
    </>
  );
}

async function BlogExplorer({
  searchParams,
}: Pick<PageProps<"/blog">, "searchParams">) {
  const params = await searchParams;
  const activeCategory = readStringParam(params.category);

  const [articles, categoryNames] = await Promise.all([
    getArticles(),
    getArticleCategoryNames(),
  ]);

  const validCategory =
    activeCategory && categoryNames.includes(activeCategory)
      ? activeCategory
      : undefined;

  const filtered = validCategory
    ? articles.filter((article) => article.category === validCategory)
    : articles;

  const chips: FilterChip[] = [
    {
      label: "همه مقالات",
      href: buildFilterHref("/blog", {}, { category: undefined }),
      active: !validCategory,
    },
    ...categoryNames.map((name) => ({
      label: name,
      href: buildFilterHref("/blog", {}, { category: name }),
      active: validCategory === name,
    })),
  ];

  return (
    <div className="flex flex-col gap-8">
      <FilterBar
        chipsLabel="موضوع"
        chips={chips}
        resultSummary={
          validCategory
            ? `${toPersianDigits(filtered.length)} مقاله در موضوع «${validCategory}»`
            : `${toPersianDigits(filtered.length)} مقاله منتشر شده است`
        }
      />

      {filtered.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="مقاله‌ای در این موضوع نیست"
          description="موضوع دیگری را انتخاب کنید یا همه مقالات را ببینید."
          action={{ label: "همه مقالات", href: "/blog" }}
        />
      )}
    </div>
  );
}
