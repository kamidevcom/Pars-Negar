import { Suspense } from "react";
import { CardGridSkeleton, FilterBarSkeleton } from "@/components/pages/skeletons";
import { PageHero } from "@/components/pages/page-hero";
import { ServiceGrid } from "@/components/services/service-grid";
import { CTASection } from "@/components/ui/cta-section";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterBar, type FilterChip } from "@/components/ui/filter-bar";
import {
  getCategories,
  getServices,
  serviceMatchesQuery,
} from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { buildFilterHref, readStringParam } from "@/lib/search-params";
import { toPersianDigits } from "@/lib/format";

export const metadata = createPageMetadata({
  title: "خدمات",
  description:
    "فهرست کامل خدمات پارس نگار در چهار حوزه طراحی و هویت بصری، چاپ، وب و دیجیتال، و سیستم‌های کسب‌وکار.",
  path: "/services",
});

export default function ServicesPage(props: PageProps<"/services">) {
  return (
    <>
      <PageHero
        eyebrow="خدمات پارس نگار"
        title="از نیاز شما تا خدمت مناسب"
        description="در چهار حوزه خدمت می‌کنیم: طراحی و هویت بصری، چاپ و اقلام تبلیغاتی، وب‌سایت و راهکارهای دیجیتال، و سیستم‌های کسب‌وکار. اگر مطمئن نیستید کدام خدمت مناسب شماست، با جست‌وجو یا فیلتر شروع کنید."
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
            <ServicesExplorer searchParams={props.searchParams} />
          </Suspense>
        </Container>
      </section>
      <CTASection
        title="مطمئن نیستید کدام خدمت مناسب کسب‌وکار شماست؟"
        description="وضعیت فعلی خود را توضیح دهید؛ راهکار متناسب با هدف و بودجه شما پیشنهاد می‌شود."
        primaryAction={{ label: "درخواست مشاوره اولیه", href: "/consultation" }}
        secondaryAction={{ label: "مشاهده بسته‌های خدمت", href: "/packages" }}
      />
    </>
  );
}

async function ServicesExplorer({
  searchParams,
}: Pick<PageProps<"/services">, "searchParams">) {
  const params = await searchParams;
  const query = (readStringParam(params.q) ?? "").trim();
  const activeCategory = readStringParam(params.category);

  const [categories, services] = await Promise.all([getCategories(), getServices()]);

  const activeCategoryRecord = categories.find(
    (category) => category.slug === activeCategory,
  );

  const filtered = services.filter((service) => {
    const matchesCategory = activeCategoryRecord
      ? service.categorySlug === activeCategoryRecord.slug
      : true;
    const matchesText = query ? serviceMatchesQuery(service, query) : true;
    return matchesCategory && matchesText;
  });

  const current = {
    q: query || undefined,
    category: activeCategoryRecord?.slug,
  };

  const chips: FilterChip[] = [
    {
      label: "همه دسته‌ها",
      href: buildFilterHref("/services", current, { category: undefined }),
      active: !activeCategoryRecord,
    },
    ...categories.map((category) => ({
      label: category.shortTitle,
      href: buildFilterHref("/services", current, { category: category.slug }),
      active: activeCategoryRecord?.slug === category.slug,
    })),
  ];

  const categoryTitles = Object.fromEntries(
    categories.map((category) => [category.slug, category.title]),
  );

  const summaryParts: string[] = [];
  if (query) summaryParts.push(`جست‌وجوی «${query}»`);
  if (activeCategoryRecord) summaryParts.push(`دسته «${activeCategoryRecord.title}»`);

  return (
    <div className="flex flex-col gap-8">
      <FilterBar
        search={{
          basePath: "/services",
          defaultValue: query,
          placeholder: "جست‌وجو در خدمات؛ مثلاً: لوگو، سایت، انبار…",
          preserve: { category: activeCategoryRecord?.slug },
        }}
        chips={chips}
        resultSummary={
          summaryParts.length > 0
            ? `${toPersianDigits(filtered.length)} خدمت برای ${summaryParts.join(" و ")} پیدا شد.`
            : `${toPersianDigits(filtered.length)} خدمت در دسترس است.`
        }
      />

      {filtered.length > 0 ? (
        <ServiceGrid services={filtered} categoryTitles={categoryTitles} />
      ) : (
        <EmptyState
          title="خدمتی با این مشخصات پیدا نشد"
          description="عبارت دیگری را امتحان کنید یا فیلترها را بردارید. اگر نیاز شما خاص است، از فرم مشاوره استفاده کنید تا مسیر متناسب پیشنهاد شود."
          action={{ label: "درخواست مشاوره", href: "/consultation" }}
          secondaryAction={{ label: "حذف فیلترها", href: "/services" }}
        />
      )}
    </div>
  );
}
