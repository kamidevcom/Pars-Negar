import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { CardGridSkeleton } from "@/components/pages/skeletons";
import { PageHero } from "@/components/pages/page-hero";
import { ServiceGrid } from "@/components/services/service-grid";
import { CTASection } from "@/components/ui/cta-section";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import {
  getCategories,
  getServices,
  serviceMatchesQuery,
} from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { readStringParam } from "@/lib/search-params";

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
        imageSrc="/images/covers/pages/services-final.webp"
        imageQuality={90}
        eyebrow="خدمات پارس نگار"
        title="از نیاز تا خدمت مناسب"
        description="از طراحی و چاپ تا وب‌سایت و سیستم‌های کسب‌وکار؛ قیمت و زمان اجرای خدمات را ببینید و گزینه‌های دلخواهتان را به سبد اضافه کنید."
      />
      <section className="py-10 md:py-14">
        <Container>
          <Suspense
            fallback={
              <div className="flex flex-col gap-8">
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

  const categoryTitles = Object.fromEntries(
    categories.map((category) => [category.slug, category.title]),
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="overflow-hidden rounded-[1.35rem] border border-blue-100 bg-gradient-to-b from-white to-slate-50 p-4 sm:p-6">
        <h2 className="text-lg font-extrabold text-primary sm:text-xl">دنبال چه خدمتی هستید؟</h2>
        <p className="mt-1 text-sm font-medium text-secondary-foreground">از میان مسیرهای اصلی یکی را انتخاب کنید.</p>
        <nav aria-label="دسترسی سریع به خدمات اصلی" className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3 xl:grid-cols-6">
          {quickServices.map((item) => {
            const selected = activeFocus?.id === item.id;
            return (
              <Link
                key={item.id}
                href={selected ? "/services" : `/services?focus=${item.id}`}
                scroll={false}
                aria-current={selected ? "true" : undefined}
                className={`group flex min-h-[7.5rem] flex-col items-center justify-start gap-2.5 rounded-[1.05rem] border px-2 py-3 text-center transition-[background,border-color,box-shadow,transform] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:min-h-28 sm:gap-3 sm:px-3 sm:py-4 ${selected ? "border-blue-300 bg-blue-50 shadow-[0_10px_24px_-18px_rgba(30,58,138,0.55)]" : "border-slate-200/80 bg-white hover:border-blue-200 hover:bg-blue-50/70 hover:shadow-[0_12px_24px_-20px_rgba(30,58,138,0.45)]"}`}
              >
                <span className="relative h-14 w-full max-w-[5.5rem] sm:h-28 sm:max-w-[9rem]">
                  <Image src={item.image} alt="" fill sizes="(max-width: 639px) 88px, 144px" className="object-contain transition-transform duration-200 group-hover:scale-[1.04]" />
                </span>
                <span className={`text-[0.78rem] font-black leading-6 text-primary sm:text-sm ${selected ? "text-primary" : ""}`}>
                  {item.title}
                </span>
              </Link>
            );
          })}
        </nav>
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
