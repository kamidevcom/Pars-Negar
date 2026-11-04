import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { PackageCard } from "@/components/packages/package-card";
import { PageHero } from "@/components/pages/page-hero";
import { DetailSkeleton } from "@/components/pages/skeletons";
import { ServiceGrid } from "@/components/services/service-grid";
import { ButtonLink } from "@/components/ui/button";
import { CTASection } from "@/components/ui/cta-section";
import { CheckList } from "@/components/ui/check-list";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  getContactConfiguration,
  getIndustries,
  getIndustryBySlug,
  getPackagesBySlugs,
  getServicesBySlugs,
} from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { readStringParam } from "@/lib/search-params";
import { BeautySalonLanding } from "@/components/beauty-salon/beauty-salon-landing";
import { SALON_INDUSTRY } from "@/components/beauty-salon/salon-content";
import { RealEstateLanding } from "@/components/real-estate/real-estate-landing";
import { REAL_ESTATE_INDUSTRY } from "@/components/real-estate/real-estate-content";

export async function generateStaticParams() {
  const industries = await getIndustries();
  return industries.map((industry) => ({ slug: industry.slug }));
}

export async function generateMetadata(
  props: PageProps<"/industries/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const industry = await getIndustryBySlug(slug);
  if (!industry) {
    return createPageMetadata({ title: "حوزه فعالیت پیدا نشد", path: "/industries" });
  }
  if (industry.slug === SALON_INDUSTRY) {
    return createPageMetadata({
      title: "کاتالوگ دیجیتال سالن زیبایی | طرح رایگان ۱۰ سالن",
      description:
        "کاتالوگ دیجیتال و هویت بصری رایگان برای ۱۰ سالن زیبایی منتخب. تست ۶۰ ثانیه‌ای ویترین سالن را بدهید و برای جایگاه رایگان درخواست ثبت کنید.",
      path: `/industries/${industry.slug}`,
      image: "/images/og/beauty-salons.jpg",
    });
  }
  if (industry.slug === REAL_ESTATE_INDUSTRY) {
    return createPageMetadata({
      title: "بروشور خدمات آژانس املاک | کارت، سربرگ، فایل و سایت",
      description:
        "اقلام پرتقاضای مشاوران املاک: کارت ویزیت، سربرگ، فرم معرفی فایل، تابلو، هویت بصری، سایت استعلام ملک و سامانه پیگیری مشتریان.",
      path: `/industries/${industry.slug}`,
    });
  }
  return createPageMetadata({
    title: industry.title,
    description: industry.summary,
    path: `/industries/${industry.slug}`,
  });
}

export default function IndustryDetailPage(props: PageProps<"/industries/[slug]">) {
  return (
    <Suspense fallback={<Container><DetailSkeleton /></Container>}>
      <IndustryDetail params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function IndustryDetail({
  params,
  searchParams,
}: Pick<PageProps<"/industries/[slug]">, "params" | "searchParams">) {
  const { slug } = await params;
  const industry = await getIndustryBySlug(slug);
  if (!industry) {
    notFound();
  }

  if (slug === SALON_INDUSTRY) {
    const [contact, query] = await Promise.all([getContactConfiguration(), searchParams]);
    const phone = contact.channels.find((channel) => channel.href?.startsWith("tel:") && !channel.isPlaceholder);
    const salonName = (readStringParam(query.salon) ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
    return <BeautySalonLanding
      initialSalonName={salonName}
      phone={phone?.href ? { value: phone.value, href: phone.href } : undefined}
      hours={contact.hours.replace(/^ساعت پاسخ‌گویی:\s*/, "")}
    />;
  }

  if (slug === REAL_ESTATE_INDUSTRY) {
    return <RealEstateLanding />;
  }

  const [recommendedServices, recommendedPackages, allIndustries] =
    await Promise.all([
      getServicesBySlugs(industry.recommendedServiceSlugs),
      getPackagesBySlugs(industry.recommendedPackageSlugs),
      getIndustries(),
    ]);

  const otherIndustries = allIndustries.filter((item) => item.slug !== industry.slug);

  return (
    <>
      <PageHero
        breadcrumbPath={`/industries/${industry.slug}`}
        breadcrumbs={[
          { label: "خانه", href: "/" },
          { label: "حوزه‌های فعالیت", href: "/industries" },
          { label: industry.title },
        ]}
        eyebrow="حوزه فعالیت"
        title={industry.title}
        description={industry.summary}
        imageSrc="/images/covers/pages/industries-final.webp"
        actions={
          <>
            <ButtonLink href="/consultation">
              مشورت درباره نیاز این حوزه
            </ButtonLink>
            <ButtonLink href="/packages" variant="secondary">
              مشاهده بسته‌ها
            </ButtonLink>
          </>
        }
      />

      <section className="py-10 md:py-14">
        <Container className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
          <div className="flex flex-col gap-4">
            <SectionHeading as="h2" title="وضعیت این حوزه" />
            {industry.description.map((paragraph) => (
              <p
                key={paragraph}
                className="text-base leading-9 text-secondary-foreground"
              >
                {paragraph}
              </p>
            ))}
          </div>

          <div className="rounded-xl border border-border bg-white p-6 shadow-card">
            <p className="text-sm font-bold text-foreground">حوزه‌های دیگر</p>
            <ul className="mt-4 flex flex-col divide-y divide-border">
              {otherIndustries.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/industries/${item.slug}`}
                    className="flex items-center justify-between gap-3 py-2.5 text-sm text-secondary-foreground transition-colors hover:text-primary"
                  >
                    {item.title}
                    <ArrowLeft
                      className="size-3.5 shrink-0 text-border-strong"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section className="border-y border-border bg-white py-10 md:py-14">
        <Container>
          <SectionHeading
            eyebrow="چالش‌های رایج"
            title={`کسب‌وکارهای این حوزه معمولاً با این مسائل روبه‌رو هستند`}
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {industry.challenges.map((challenge) => (
              <div
                key={challenge}
                className="flex items-start gap-3 rounded-xl border border-border bg-muted/30 p-5"
              >
                <AlertTriangle
                  className="mt-0.5 size-4.5 shrink-0 text-warning"
                  aria-hidden="true"
                />
                <p className="text-sm leading-7 text-foreground">{challenge}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-10 md:py-14">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="پیشنهاد ما"
              title="چگونه این چالش‌ها را حل می‌کنیم"
              description="این نقاط، محور پیشنهاد ما برای کسب‌وکارهای این حوزه است."
            />
            <ButtonLink href="/consultation" className="mt-6">
              بررسی وضعیت کسب‌وکار من
            </ButtonLink>
          </div>
          <CheckList items={industry.supportPoints} />
        </Container>
      </section>

      <section className="border-y border-border bg-white py-10 md:py-14">
        <Container>
          <SectionHeading
            eyebrow="خدمات پیشنهادی"
            title="خدماتی که بیشترین اثر را دارند"
            action={{ label: "همه خدمات", href: "/services" }}
          />
          <div className="mt-8">
            <ServiceGrid services={recommendedServices} />
          </div>
        </Container>
      </section>

      {recommendedPackages.length > 0 ? (
        <section className="py-10 md:py-14">
          <Container>
            <SectionHeading
              eyebrow="بسته‌های پیشنهادی"
              title="شروع هماهنگ با بسته‌های این حوزه"
              action={{ label: "همه بسته‌ها", href: "/packages" }}
            />
            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {recommendedPackages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      <CTASection
        title={`نیاز ${industry.title} خود را مطرح کنید`}
        description="از یک توضیح کوتاه در فرم شروع کنید؛ مسیر پیشنهادی و برآورد هزینه دریافت می‌کنید."
        primaryAction={{ label: "ثبت درخواست", href: "/request" }}
        secondaryAction={{ label: "تماس با ما", href: "/contact" }}
      />
    </>
  );
}
