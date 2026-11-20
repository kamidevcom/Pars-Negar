import { Suspense } from "react";
import { CardGridSkeleton } from "@/components/pages/skeletons";
import { PageHero } from "@/components/pages/page-hero";
import {
  ServicesExplorer,
  type QuickServiceFocus,
} from "@/components/services/services-explorer";
import { CTASection } from "@/components/ui/cta-section";
import { Container } from "@/components/ui/container";
import { getCategories, getServices } from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { readStringParam } from "@/lib/search-params";

const quickServices: QuickServiceFocus[] = [
  { id: "business-card", title: "کارت ویزیت", image: "/images/service-icons/business-card.webp", slugs: ["business-card-design", "business-card-print"] },
  { id: "logo", title: "لوگو و هویت بصری", hint: "طراحی و بازطراحی برند", image: "/images/service-icons/logo.webp", slugs: ["logo-design", "visual-identity", "brand-redesign"] },
  { id: "website", title: "طراحی سایت", image: "/images/service-icons/website.webp", slugs: ["corporate-website", "service-business-website", "ecommerce-website", "landing-page", "website-maintenance"] },
  { id: "print", title: "چاپ و تبلیغات", hint: "تراکت، کاتالوگ و اقلام چاپی", image: "/images/service-icons/print.webp", slugs: ["business-card-print", "flyer-brochure-print", "poster-banner-print", "label-print", "packaging-promotional-print", "custom-print"] },
  { id: "management", title: "نرم‌افزار مدیریتی", image: "/images/service-icons/management.webp", slugs: ["custom-admin-panel", "customer-management", "order-management", "online-appointment-system", "management-dashboards", "reporting-analytics"] },
  { id: "automation", title: "اتوماسیون کسب‌وکار", hint: "فرایندها و اتصال سیستم‌ها", image: "/images/service-icons/automation.webp", slugs: ["process-analysis", "workflow-automation", "system-integration", "inventory-payment-workflows", "custom-business-software"] },
];
export const metadata = createPageMetadata({
  title: "خدمات",
  description:
    "فهرست خدمات پارس نگار در طراحی و هویت بصری، چاپ، وب و دیجیتال و سیستم‌های کسب‌وکار؛ از جمله طراحی سایت نوبت‌دهی در مشهد.",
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
            <ServicesExplorerLoader searchParams={props.searchParams} />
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

async function ServicesExplorerLoader({
  searchParams,
}: Pick<PageProps<"/services">, "searchParams">) {
  const params = await searchParams;
  const initialFocusId = readStringParam(params.focus) ?? undefined;
  const initialCategorySlug = readStringParam(params.category) ?? undefined;
  const [categories, services] = await Promise.all([getCategories(), getServices()]);

  return (
    <ServicesExplorer
      services={services}
      categories={categories}
      quickServices={quickServices}
      initialFocusId={initialFocusId}
      initialCategorySlug={initialCategorySlug}
    />
  );
}
