import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowLeft, CheckCircle2, PlusCircle } from "lucide-react";
import { FAQAccordion } from "@/components/faq/faq-accordion";
import { PackageCard } from "@/components/packages/package-card";
import { AddPackageButton } from "@/components/services/service-order-cart";
import { ConsultationChoice } from "@/components/services/consultation-choice";
import { PageHero } from "@/components/pages/page-hero";
import { DetailSkeleton } from "@/components/pages/skeletons";
import { ButtonLink } from "@/components/ui/button";
import { CheckList } from "@/components/ui/check-list";
import { CTASection } from "@/components/ui/cta-section";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  getFaqsForPackage,
  getPackageBySlug,
  getPackages,
  getServicesBySlugs,
} from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { toPersianDigits } from "@/lib/format";
import type { PackageInclude } from "@/lib/types";
import { packageCoverSrc } from "@/lib/covers";

export async function generateStaticParams() {
  const packages = await getPackages();
  return packages.map((pkg) => ({ slug: pkg.slug }));
}

export async function generateMetadata(
  props: PageProps<"/packages/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const pkg = await getPackageBySlug(slug);
  if (!pkg) {
    return createPageMetadata({ title: "بسته پیدا نشد", path: "/packages" });
  }
  return createPageMetadata({
    title: pkg.title,
    description: `${pkg.tagline} — ${pkg.summary}`,
    path: `/packages/${pkg.slug}`,
  });
}

export default function PackageDetailPage(props: PageProps<"/packages/[slug]">) {
  return (
    <Suspense fallback={<Container><DetailSkeleton /></Container>}>
      <PackageDetail params={props.params} />
    </Suspense>
  );
}

async function PackageDetail({
  params,
}: Pick<PageProps<"/packages/[slug]">, "params">) {
  const { slug } = await params;
  const pkg = await getPackageBySlug(slug);
  if (!pkg) {
    notFound();
  }

  const includedServiceSlugs = pkg.includes
    .map((item) => item.serviceSlug)
    .filter((value): value is string => Boolean(value));

  const [includedServices, faqs, allPackages] = await Promise.all([
    getServicesBySlugs(includedServiceSlugs),
    getFaqsForPackage(pkg),
    getPackages(),
  ]);

  const serviceTitleBySlug = new Map(
    includedServices.map((service) => [service.slug, service.title]),
  );
  const serviceHrefBySlug = new Map(
    includedServices.map((service) => [service.slug, `/services/${service.slug}`]),
  );

  const relatedPackages = allPackages.filter((item) =>
    pkg.relatedPackageSlugs.includes(item.slug),
  );

  return (
    <>
      <PageHero
        breadcrumbPath={`/packages/${pkg.slug}`}
        breadcrumbs={[
          { label: "خانه", href: "/" },
          { label: "بسته‌های خدمت", href: "/packages" },
          { label: pkg.title },
        ]}
        eyebrow="بسته خدمت"
        title={pkg.title}
        description={`${pkg.tagline} — ${pkg.summary}`}
        imageSrc={packageCoverSrc(pkg.slug)}
        actions={
          <>
            <AddPackageButton pkg={pkg} showLabel />
            <ConsultationChoice label="مشورت پیش از انتخاب" />
          </>
        }
        meta={
          <p className="text-sm text-secondary-foreground">
            شامل {toPersianDigits(pkg.includes.length)} قلم خدمت — قیمت پس از
            بررسی دامنه کار اعلام می‌شود.
          </p>
        }
      />

      <section className="py-10 md:py-14">
        <Container className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
          <div>
            <SectionHeading
              as="h2"
              eyebrow="مناسب برای"
              title="این بسته برای چه کسب‌وکارهایی طراحی شده؟"
            />
            <div className="mt-6">
              <CheckList items={pkg.idealFor} />
            </div>

            <div className="mt-12">
              <SectionHeading
                as="h2"
                eyebrow="چالش‌ها"
                title="چه مشکلاتی را برطرف می‌کند؟"
              />
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {pkg.problems.map((problem) => (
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
                eyebrow="محتویات بسته"
                title="چه چیزهایی دریافت می‌کنید؟"
                description="هر قلم بسته قابل سفارش مستقل هم هست؛ داخل بسته با هماهنگی کامل و قیمت‌گذاری یکپارچه ارائه می‌شود."
              />
              <ul className="mt-6 flex flex-col gap-4">
                {pkg.includes.map((item) => (
                  <PackageIncludeItem
                    key={item.title}
                    item={item}
                    serviceTitle={
                      item.serviceSlug
                        ? serviceTitleBySlug.get(item.serviceSlug)
                        : undefined
                    }
                    serviceHref={
                      item.serviceSlug
                        ? serviceHrefBySlug.get(item.serviceSlug)
                        : undefined
                    }
                  />
                ))}
              </ul>
            </div>

            {pkg.optionalAddOns.length > 0 ? (
              <div className="mt-12">
                <SectionHeading
                  as="h2"
                  eyebrow="افزودنی‌های اختیاری"
                  title="در صورت نیاز می‌توانید اضافه کنید"
                  description="این موارد بخشی از بسته نیستند و بر اساس نیاز، جداگانه برآورد می‌شوند."
                />
                <div className="mt-6 flex flex-wrap gap-2.5">
                  {pkg.optionalAddOns.map((addOn) => (
                    <span
                      key={addOn}
                      className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-border-strong bg-white px-3.5 py-1.5 text-sm text-secondary-foreground"
                    >
                      <PlusCircle className="size-3.5 text-accent" aria-hidden="true" />
                      {addOn}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {pkg.scopeNotes.length > 0 ? (
              <div className="mt-12">
                <SectionHeading
                  as="h2"
                  eyebrow="نکات مهم"
                  title="پیش از سفارش بدانید"
                />
                <div className="mt-6 rounded-xl border border-border bg-muted/40 p-6">
                  <ul className="flex flex-col gap-3">
                    {pkg.scopeNotes.map((note) => (
                      <li
                        key={note}
                        className="flex items-start gap-3 text-sm leading-7 text-secondary-foreground"
                      >
                        <span
                          className="mt-2.5 size-1.5 shrink-0 rounded-full bg-border-strong"
                          aria-hidden="true"
                        />
                        {note}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}

            {faqs.length > 0 ? (
              <div className="mt-12">
                <SectionHeading
                  as="h2"
                  eyebrow="پرسش‌های متداول"
                  title="پرسش‌های رایج درباره این بسته"
                  action={{ label: "همه پرسش‌ها", href: "/faq" }}
                />
                <FAQAccordion items={faqs} className="mt-6" />
              </div>
            ) : null}
          </div>

          <aside className="flex flex-col gap-6">
            <div className="rounded-xl border border-border bg-white p-6 shadow-card">
              <h2 className="text-base font-bold text-foreground">خلاصه بسته</h2>
              <p className="mt-3 text-sm leading-7 text-secondary-foreground">
                {pkg.summary}
              </p>
              <div className="mt-5 rounded-lg bg-muted/70 p-4">
                <p className="text-xs leading-6 text-secondary-foreground">
                  {pkg.pricingNote}
                </p>
              </div>
              <ButtonLink
                href={`/request?package=${pkg.slug}`}
                className="mt-5 w-full"
              >
                ثبت درخواست و دریافت برآورد
              </ButtonLink>
            </div>

            {includedServices.length > 0 ? (
              <div className="rounded-xl border border-border bg-white p-6 shadow-card">
                <h2 className="text-base font-bold text-foreground">
                  خدمات داخل بسته
                </h2>
                <ul className="mt-4 flex flex-col divide-y divide-border">
                  {includedServices.map((service) => (
                    <li key={service.id} className="py-2.5">
                      <Link
                        href={`/services/${service.slug}`}
                        className="flex items-center justify-between gap-3 text-sm text-secondary-foreground transition-colors hover:text-primary"
                      >
                        {service.title}
                        <ArrowLeft
                          className="size-3.5 shrink-0 text-border-strong"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="rounded-xl bg-primary p-6 text-white">
              <p className="text-sm font-bold">بسته دقیقاً مطابق نیاز شما نیست؟</p>
              <p className="mt-2 text-xs leading-6 text-white/80">
                می‌توانید بسته را به‌صورت اختصاصی تنظیم کنید یا خدمات مورد نیاز
                خود را جدا سفارش دهید.
              </p>
              <ButtonLink
                href="/consultation"
                variant="inverse"
                size="sm"
                className="mt-4"
              >
                تنظیم بسته اختصاصی
              </ButtonLink>
            </div>
          </aside>
        </Container>
      </section>

      {relatedPackages.length > 0 ? (
        <section className="border-t border-border bg-white py-10 md:py-14">
          <Container>
            <SectionHeading
              eyebrow="گزینه‌های دیگر"
              title="بسته‌های مرتبط"
              action={{ label: "همه بسته‌ها", href: "/packages" }}
            />
            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {relatedPackages.map((related) => (
                <PackageCard key={related.id} pkg={related} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      <CTASection
        title={`برای «${pkg.title}» آماده‌اید؟`}
        description="درخواست خود را ثبت کنید تا دامنه کار، هزینه و زمان‌بندی مشخص شود."
        primaryAction={{ label: "ثبت درخواست", href: `/request?package=${pkg.slug}` }}
        secondaryAction={{ label: "درخواست مشاوره", href: "/consultation" }}
      />
    </>
  );
}

function PackageIncludeItem({
  item,
  serviceTitle,
  serviceHref,
}: {
  item: PackageInclude;
  serviceTitle?: string;
  serviceHref?: string;
}) {
  return (
    <li className="rounded-xl border border-border bg-white p-5 shadow-card">
      <div className="flex items-start gap-3">
        <CheckCircle2
          className="mt-1 size-4.5 shrink-0 text-accent"
          aria-hidden="true"
        />
        <div>
          <h3 className="text-sm font-bold text-foreground">
            {serviceHref && serviceTitle ? (
              <Link
                href={serviceHref}
                className="underline-offset-4 transition-colors hover:text-primary hover:underline"
              >
                {item.title}
              </Link>
            ) : (
              item.title
            )}
          </h3>
          <p className="mt-1.5 text-sm leading-7 text-secondary-foreground">
            {item.description}
          </p>
          {serviceHref ? (
            <Link
              href={serviceHref}
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary underline-offset-4 hover:underline"
            >
              مشاهده جزئیات این خدمت
              <ArrowLeft className="size-3.5" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      </div>
    </li>
  );
}
