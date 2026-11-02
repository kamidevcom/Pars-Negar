import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowLeft, CalendarDays, Layers, Target } from "lucide-react";
import { FAQAccordion } from "@/components/faq/faq-accordion";
import { PackageCard } from "@/components/packages/package-card";
import { PageHero } from "@/components/pages/page-hero";
import { DetailSkeleton } from "@/components/pages/skeletons";
import { ServiceCard } from "@/components/services/service-card";
import { AddServiceButton } from "@/components/services/service-order-cart";
import { ConsultationChoice } from "@/components/services/consultation-choice";
import { ButtonLink } from "@/components/ui/button";
import { CTASection } from "@/components/ui/cta-section";
import { Container } from "@/components/ui/container";
import { ProcessTimeline } from "@/components/ui/process-timeline";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  getCategoryBySlug,
  getFaqsForService,
  getPackagesForService,
  getProcessSteps,
  getRelatedServices,
  getServiceBySlug,
  getServices,
  getServicesByCategory,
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
    categoryServices,
    relatedPackages,
    faqs,
    processSteps,
  ] = await Promise.all([
    getCategoryBySlug(service.categorySlug),
    getRelatedServices(service),
    getServicesByCategory(service.categorySlug),
    getPackagesForService(service),
    getFaqsForService(service),
    getProcessSteps(),
  ]);

  const siblingServices = categoryServices
    .filter((item) => item.slug !== service.slug)
    .slice(0, 5);

  const serviceSchema = getServiceStructuredData(service);
  const faqSchema = getFaqPageStructuredData(faqs);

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
            <AddServiceButton service={service} showLabel />
            <ConsultationChoice label="مشاوره پیش از سفارش" />
          </>
        }
      />

      <section className="py-10 md:py-14">
        <Container className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
          <div>
            <div className="flex flex-col gap-4">
              {service.intro.map((paragraph) => (
                <p key={paragraph} className="text-base leading-9 text-secondary-foreground">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-12">
              <SectionHeading
                as="h2"
                eyebrow="چالش‌ها"
                title="این خدمت چه مشکلاتی را حل می‌کند؟"
              />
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

            <div className="mt-12">
              <SectionHeading
                as="h2"
                eyebrow="موارد استفاده"
                title="برای چه موقعیت‌هایی مناسب است؟"
              />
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
              <SectionHeading
                as="h2"
                eyebrow="خروجی‌ها"
                title="چه چیزی تحویل می‌گیرید؟"
              />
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

            <div className="mt-12">
              <SectionHeading
                as="h2"
                eyebrow="فرایند اجرا"
                title="مسیر اجرای این خدمت"
                description="فرایند کلی همکاری؛ جزئیات دقیق بر اساس دامنه پروژه شما تنظیم می‌شود."
                action={{ label: "فرایند کامل همکاری", href: "/process" }}
              />
              <div className="mt-6">
                <ProcessTimeline steps={processSteps} />
              </div>
            </div>

            {faqs.length > 0 ? (
              <div className="mt-12">
                <SectionHeading
                  as="h2"
                  eyebrow="پرسش‌های متداول"
                  title="پرسش‌های رایج درباره این خدمت"
                  action={{ label: "همه پرسش‌ها", href: "/faq" }}
                />
                <FAQAccordion items={faqs} className="mt-6" />
              </div>
            ) : null}
          </div>

          <aside className="flex flex-col gap-6">
            <div className="rounded-xl border border-border bg-white p-6 shadow-card">
              <h2 className="text-base font-bold text-foreground">خلاصه خدمت</h2>
              <dl className="mt-4 flex flex-col gap-4">
                <div className="flex items-start gap-3">
                  <Layers className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-secondary-foreground">دسته خدمت</dt>
                    <dd className="mt-0.5 text-sm font-medium text-foreground">
                      {category ? (
                        <Link
                          href={`/categories/${category.slug}`}
                          className="hover:text-primary hover:underline"
                        >
                          {category.title}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CalendarDays className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-secondary-foreground">زمان‌بندی تقریبی</dt>
                    <dd className="mt-0.5 text-sm font-medium text-foreground">
                      {service.timeline ?? "پس از بررسی دامنه کار"}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Layers className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-secondary-foreground">قیمت</dt>
                    <dd className="mt-0.5 text-sm font-semibold text-foreground">
                      {formatServicePrice(service)}
                    </dd>
                  </div>
                </div>
              </dl>
              <div className="mt-5 rounded-lg bg-muted/70 p-4">
                <p className="text-xs leading-6 text-secondary-foreground">
                  {service.pricingNote}
                </p>
              </div>
            <ButtonLink
              href={`/request?service=${service.slug}`}
              className="mt-5 w-full"
            >
              {service.priceType === "quote" ? "استعلام قیمت" : "ثبت درخواست"}
            </ButtonLink>
            </div>

            <div className="rounded-xl border border-border bg-white p-6 shadow-card">
              <h2 className="text-base font-bold text-foreground">
                در همین دسته
              </h2>
              <ul className="mt-4 flex flex-col divide-y divide-border">
                {siblingServices.map((related) => (
                  <li key={related.id} className="py-2.5">
                    <Link
                      href={`/services/${related.slug}`}
                      className="flex items-center justify-between gap-3 text-sm text-secondary-foreground transition-colors hover:text-primary"
                    >
                      {related.title}
                      <ArrowLeft className="size-3.5 shrink-0 text-border-strong" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/services"
                className="mt-4 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                مشاهده همه خدمات
              </Link>
            </div>

            <div className="rounded-xl bg-primary p-6 text-white">
              <p className="text-sm font-bold">نیاز شما ترکیبی است؟</p>
              <p className="mt-2 text-xs leading-6 text-white/80">
                اگر نیاز شما شامل چند خدمت است، بسته‌های آماده یا پروژه اختصاصی
                گزینه مناسب‌تری است.
              </p>
              <ButtonLink
                href="/consultation"
                variant="inverse"
                size="sm"
                className="mt-4"
              >
                بررسی نیاز من
              </ButtonLink>
            </div>
          </aside>
        </Container>
      </section>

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
    </>
  );
}
