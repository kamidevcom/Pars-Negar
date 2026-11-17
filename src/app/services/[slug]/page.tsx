import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowLeft, CalendarDays, Target } from "lucide-react";
import { FAQAccordion } from "@/components/faq/faq-accordion";
import { PackageCard } from "@/components/packages/package-card";
import { PageHero } from "@/components/pages/page-hero";
import { DetailSkeleton } from "@/components/pages/skeletons";
import { ServiceCard } from "@/components/services/service-card";
import { AddServiceButton } from "@/components/services/service-order-cart";
import { ConsultationChoice } from "@/components/services/consultation-choice";
import { BusinessCardMaterials } from "@/components/services/business-card-materials";
import {
  BusinessCardMaterialPriceProvider,
  BusinessCardMaterialPriceText,
} from "@/components/services/business-card-material-price";
import { AppointmentLanding } from "@/components/appointment-system/appointment-landing";
import { APPOINTMENT_SERVICE_SLUG } from "@/components/appointment-system/appointment-content";
import { ButtonLink } from "@/components/ui/button";
import { CTASection } from "@/components/ui/cta-section";
import { Container } from "@/components/ui/container";
import { ServiceProcess } from "@/components/services/service-process";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  getCategoryBySlug,
  getFaqsForService,
  getPackagesForService,
  getRelatedServices,
  getServiceBySlug,
  getServices,
} from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { formatServicePrice } from "@/lib/format";
import { serviceCoverSrc } from "@/lib/covers";
import { JsonLd } from "@/components/seo/json-ld";
import { getFaqPageStructuredData, getServiceStructuredData } from "@/lib/structured-data";

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata(
  props: PageProps<"/services/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const service = await getServiceBySlug(slug);
  if (!service) {
    return createPageMetadata({ title: "خدمت پیدا نشد", path: "/services" });
  }
  return createPageMetadata({
    title: service.seoTitle ?? service.title,
    description: service.seoDescription ?? service.summary,
    path: `/services/${service.slug}`,
  });
}

export default function ServiceDetailPage(props: PageProps<"/services/[slug]">) {
  return (
    <Suspense fallback={<Container><DetailSkeleton /></Container>}>
      <ServiceDetail params={props.params} />
    </Suspense>
  );
}

async function ServiceDetail({ params }: Pick<PageProps<"/services/[slug]">, "params">) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) {
    notFound();
  }

  const [
    category,
    relatedServices,
    relatedPackages,
    faqs,
  ] = await Promise.all([
    getCategoryBySlug(service.categorySlug),
    getRelatedServices(service),
    getPackagesForService(service),
    getFaqsForService(
      service,
      service.slug === APPOINTMENT_SERVICE_SLUG || service.slug === "business-card-print"
        ? 8
        : 5,
    ),
  ]);

  const serviceSchema = getServiceStructuredData(service);
  const faqSchema = getFaqPageStructuredData(faqs);
  const isBusinessCardPrint = service.slug === "business-card-print";
  const isAppointmentSystem = service.slug === APPOINTMENT_SERVICE_SLUG;
  const fallbackPriceLabel = formatServicePrice(service, { omitFromPrefix: true });

  if (isAppointmentSystem) {
    return (
      <>
        <JsonLd data={serviceSchema} />
        {faqSchema ? <JsonLd data={faqSchema} /> : null}
        <AppointmentLanding service={service} category={category} faqs={faqs} />
      </>
    );
  }

  const mainSection = (
      <section className="py-10 pb-28 md:py-14 lg:pb-14">
        <Container className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
          <div>
            {isBusinessCardPrint ? <BusinessCardMaterials /> : null}

            {isBusinessCardPrint && faqs.length > 0 ? (
              <div className="mt-10">
                <FAQAccordion items={faqs} />
              </div>
            ) : null}

            <div className={isBusinessCardPrint ? "mt-12" : undefined}>
              <div className="flex flex-col gap-4">
                {service.intro.map((paragraph) => (
                  <p key={paragraph} className="text-base leading-9 text-secondary-foreground">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            {isBusinessCardPrint ? (
              <div className="mt-10 rounded-xl border border-border bg-white p-5 shadow-card sm:p-6">
                <SectionHeading as="h2" eyebrow="راهنماها" title="قبل از سفارش بیشتر بخوانید" />
                <ul className="mt-5 flex flex-col gap-3">
                  <li>
                    <Link
                      href="/blog/business-card-guide"
                      className="group flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-primary-soft/50 hover:text-primary"
                    >
                      <span>انواع کارت ویزیت؛ جنس، طراحی و چاپ</span>
                      <ArrowLeft
                        className="size-4 shrink-0 text-secondary-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-primary"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/blog/business-card-print-guide"
                      className="group flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-primary-soft/50 hover:text-primary"
                    >
                      <span>راهنمای کاغذ، پوشش و کیفیت چاپ</span>
                      <ArrowLeft
                        className="size-4 shrink-0 text-secondary-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-primary"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                </ul>
              </div>
            ) : null}

            <div className="mt-12">
              <SectionHeading as="h2" eyebrow="موارد استفاده" />
              <ul className="mt-6 flex flex-col gap-3">
                {service.useCases.map((useCase) => (
                  <li
                    key={useCase}
                    className="flex items-start gap-3 text-sm leading-7 text-secondary-foreground"
                  >
                    <Target
                      className="mt-1.5 size-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    {useCase}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-12">
              <SectionHeading as="h2" eyebrow="خروجی‌ها" />
              <div className="mt-6 rounded-xl border border-border bg-white p-6 shadow-card">
                <ul className="flex flex-col gap-4">
                  {service.deliverables.map((deliverable, index) => (
                    <li key={deliverable} className="flex items-start gap-4">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary-soft text-xs font-bold text-primary">
                        {(index + 1).toLocaleString("fa-IR")}
                      </span>
                      <span className="text-sm leading-7 text-secondary-foreground">
                        {deliverable}
                      </span>
                    </li>
                  ))}
                </ul>
                {service.timeline ? (
                  <p className="mt-6 flex items-center gap-2 border-t border-border pt-4 text-sm text-secondary-foreground">
                    <CalendarDays className="size-4 text-border-strong" aria-hidden="true" />
                    <span className="font-semibold text-foreground">زمان‌بندی تقریبی:</span>
                    {service.timeline}
                  </p>
                ) : null}
              </div>
            </div>

            {!isBusinessCardPrint ? (
              <div className="mt-12">
                <SectionHeading as="h2" eyebrow="مسیر اجرا" />
                <ServiceProcess />
              </div>
            ) : null}

            {!isBusinessCardPrint && faqs.length > 0 ? (
              <div className="mt-12">
                <FAQAccordion items={faqs} />
              </div>
            ) : null}

            <div className="mt-12">
              <SectionHeading as="h2" eyebrow="چالش‌ها" />
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {service.problems.map((problem) => (
                  <div
                    key={problem}
                    className="rounded-xl border border-border bg-white p-5 shadow-card"
                  >
                    <p className="text-sm leading-7 text-foreground">{problem}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside>
            <div className="hidden lg:sticky lg:top-24 lg:z-10 lg:flex lg:flex-col lg:gap-4">
              <div className="rounded-2xl bg-linear-to-br from-primary via-primary-hover to-accent p-5 text-white shadow-[0_18px_40px_-24px_rgb(30_58_138/0.85)]">
                <p className="text-[0.7rem] font-semibold tracking-wide text-white/70">
                  شروع قیمت
                </p>
                {isBusinessCardPrint ? (
                  <BusinessCardMaterialPriceText className="mt-2 text-[1.65rem] font-extrabold leading-10 tracking-tight md:text-[1.85rem]" />
                ) : (
                  <p className="mt-2 text-[1.65rem] font-extrabold leading-10 tracking-tight md:text-[1.85rem]">
                    {fallbackPriceLabel}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl bg-accent-soft px-3.5 py-3">
                <p className="text-xs font-medium text-secondary-foreground">زمان‌بندی تقریبی</p>
                <p className="text-sm font-semibold text-foreground">
                  {service.timeline ?? "پس از بررسی دامنه کار"}
                </p>
              </div>

              <p className="text-xs leading-7 text-secondary-foreground">
                {service.pricingNote}
              </p>

              <AddServiceButton service={service} showLabel fullWidth />

              <div className="rounded-[1.35rem] border border-border bg-primary-soft/60 p-5 shadow-card">
                <p className="text-sm font-bold text-primary">نیاز شما ترکیبی است؟</p>
                <p className="mt-2 text-xs leading-6 text-secondary-foreground">
                  اگر نیاز شما شامل چند خدمت است، بسته‌های آماده یا پروژه اختصاصی
                  گزینه مناسب‌تری است.
                </p>
                <ButtonLink
                  href="/consultation"
                  size="sm"
                  className="mt-4"
                >
                  بررسی نیاز من
                </ButtonLink>
              </div>
            </div>
          </aside>

          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-white/95 px-4 py-3 shadow-[0_-12px_30px_-18px_rgb(15_23_42/0.35)] backdrop-blur-md lg:hidden pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="mx-auto flex max-w-lg items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-[0.65rem] font-semibold text-secondary-foreground">شروع قیمت</p>
                {isBusinessCardPrint ? (
                  <BusinessCardMaterialPriceText className="truncate text-base font-extrabold text-primary" />
                ) : (
                  <p className="truncate text-base font-extrabold text-primary">
                    {fallbackPriceLabel}
                  </p>
                )}
              </div>
              <AddServiceButton service={service} showLabel className="shrink-0" />
            </div>
          </div>
        </Container>
      </section>
  );

  return (
    <>
      <JsonLd data={serviceSchema} />
      {faqSchema ? <JsonLd data={faqSchema} /> : null}
      <PageHero
        breadcrumbPath={`/services/${service.slug}`}
        breadcrumbs={[
          { label: "خانه", href: "/" },
          { label: "خدمات", href: "/services" },
          ...(category
            ? [{ label: category.title, href: `/categories/${category.slug}` }]
            : []),
          { label: service.title },
        ]}
        eyebrow={category?.title}
        title={service.title}
        description={service.summary}
        imageSrc={serviceCoverSrc(service.slug)}
        actions={
          <>
            <AddServiceButton service={service} />
            <ConsultationChoice label="مشاوره پیش از سفارش" />
          </>
        }
      />

      {isBusinessCardPrint ? (
        <BusinessCardMaterialPriceProvider>{mainSection}</BusinessCardMaterialPriceProvider>
      ) : (
        mainSection
      )}

      {relatedPackages.length > 0 ? (
        <section className="border-t border-border bg-white py-10 md:py-14">
          <Container>
            <SectionHeading
              eyebrow="بسته‌های مرتبط"
              title="این خدمت در این بسته‌ها ارائه می‌شود"
              action={{ label: "همه بسته‌ها", href: "/packages" }}
            />
            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {relatedPackages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      <section className="py-10 md:py-14">
        <Container>
          <SectionHeading
            eyebrow="ادامه مسیر"
            title="خدمات مرتبط"
            description="خدماتی که معمولاً همراه این خدمت سفارش داده می‌شوند."
          />
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {relatedServices.map((related) => (
              <ServiceCard key={related.id} service={related} />
            ))}
          </div>
        </Container>
      </section>

      <CTASection
        title={`آماده شروع ${service.title} هستید؟`}
        description="درخواست خود را ثبت کنید تا دامنه کار، هزینه و زمان‌بندی برای شما مشخص شود."
        primaryAction={{
          label: "ثبت درخواست",
          href: `/request?service=${service.slug}`,
        }}
        secondaryAction={{ label: "درخواست مشاوره", href: "/consultation" }}
      />
      <div className="h-20 lg:hidden" aria-hidden="true" />
    </>
  );
}
