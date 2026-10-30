import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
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
import styles from "./services.module.css";
import { ServiceOrderCart } from "@/components/services/service-order-cart";

const quickServices = [
  { id: "business-card", title: "کارت ویزیت", image: "/images/service-icons/business-card.webp", slugs: ["business-card-design", "business-card-print"] },
  { id: "logo", title: "لوگو و هویت بصری", hint: "طراحی و بازطراحی برند", image: "/images/service-icons/logo.webp", slugs: ["logo-design", "visual-identity", "brand-redesign"] },
  { id: "website", title: "طراحی سایت", image: "/images/service-icons/website.webp", slugs: ["corporate-website", "service-business-website", "ecommerce-website", "landing-page", "website-maintenance"] },
  { id: "print", title: "چاپ و تبلیغات", hint: "تراکت، کاتالوگ و اقلام چاپی", image: "/images/service-icons/print.webp", slugs: ["business-card-print", "flyer-brochure-print", "poster-banner-print", "label-print", "packaging-promotional-print", "custom-print"] },
  { id: "management", title: "نرم‌افزار مدیریتی", image: "/images/service-icons/management.webp", slugs: ["custom-admin-panel", "customer-management", "order-management", "management-dashboards", "reporting-analytics"] },
  { id: "automation", title: "اتوماسیون کسب‌وکار", hint: "فرایندها و اتصال سیستم‌ها", image: "/images/service-icons/automation.webp", slugs: ["process-analysis", "workflow-automation", "system-integration", "inventory-payment-workflows", "custom-business-software"] },
];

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
        imageSrc="/images/covers/services-header-hq.webp"
        imageQuality={90}
        className={styles.hero}
        eyebrow="خدمات پارس نگار"
        title="از نیاز شما تا خدمت مناسب"
      />
      <ServiceOrderCart><section className="py-10 md:py-14">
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
      </section></ServiceOrderCart>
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
  const activeFocus = quickServices.find((item) => item.id === readStringParam(params.focus));

  const [categories, services] = await Promise.all([getCategories(), getServices()]);

  const activeCategoryRecord = categories.find(
    (category) => category.slug === activeCategory,
  );

  const filtered = services.filter((service) => {
    const matchesCategory = activeCategoryRecord
      ? service.categorySlug === activeCategoryRecord.slug
      : true;
    const matchesText = query ? serviceMatchesQuery(service, query) : true;
    return matchesCategory && matchesText && (!activeFocus || activeFocus.slugs.includes(service.slug));
  });

  const current = {
    q: query || undefined,
    category: activeCategoryRecord?.slug,
    focus: activeFocus?.id,
  };

  const chips: FilterChip[] = [
    {
      label: "همه دسته‌ها",
      href: buildFilterHref("/services", current, { category: undefined, focus: undefined }),
      active: !activeCategoryRecord && !activeFocus,
    },
    ...categories.map((category) => ({
      label: category.shortTitle,
      href: buildFilterHref("/services", current, { category: category.slug, focus: undefined }),
      active: activeCategoryRecord?.slug === category.slug,
    })),
  ];

  const categoryTitles = Object.fromEntries(
    categories.map((category) => [category.slug, category.title]),
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="rounded-2xl border border-blue-100 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-extrabold text-primary sm:text-xl">دنبال چه خدمتی هستید؟</h2>
        <nav aria-label="دسترسی سریع به خدمات اصلی" className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {quickServices.map((item) => {
            const selected = activeFocus?.id === item.id;
            return (
              <Link key={item.id} href={selected ? "/services" : `/services?focus=${item.id}`} scroll={false} aria-current={selected ? "true" : undefined}
                className={`flex min-h-28 flex-col items-center justify-center gap-3 rounded-xl border p-4 text-center text-blue-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${selected ? "border-blue-400 bg-blue-50" : "border-transparent bg-transparent hover:bg-blue-50"}`}>
                <span className="relative h-28 w-32 sm:h-32 sm:w-36">
                  <Image src={item.image} alt="" fill sizes="(max-width: 639px) 128px, 144px" className="object-contain" />
                </span>
                <span className="text-sm font-extrabold leading-6">{item.title}</span>
              </Link>
            );
          })}
        </nav>
      <FilterBar
        inline
        chipsLabel=""
        className="mt-6 border-t border-border pt-5"
        search={{
          basePath: "/services",
          defaultValue: query,
          placeholder: "نام خدمت را بنویسید؛ مثلاً کارت ویزیت یا طراحی سایت",
          preserve: { category: activeCategoryRecord?.slug, focus: activeFocus?.id },
        }}
        chips={chips}
      />
      </div>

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
