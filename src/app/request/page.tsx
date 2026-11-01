import Link from "next/link";
import { Suspense } from "react";
import { ClipboardCheck, Clock, FileText, ShieldCheck } from "lucide-react";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { PageHero } from "@/components/pages/page-hero";
import { DetailSkeleton } from "@/components/pages/skeletons";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { getCategories, getIndustries, getPackages, getServices } from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { readStringParam } from "@/lib/search-params";

export const metadata = createPageMetadata({
  title: "ثبت درخواست پروژه",
  description:
    "نیاز کسب‌وکار خود را ثبت کنید تا دامنه کار، برآورد هزینه و زمان‌بندی برای شما مشخص شود.",
  path: "/request",
});

const preparationTips = [
  {
    icon: FileText,
    title: "وضعیت فعلی را بنویسید",
    description:
      "لازم نیست راهکار بدانید؛ فقط توضیح دهید الان چه دارید و چه چیزی کم است.",
  },
  {
    icon: ClipboardCheck,
    title: "هدف خود را مشخص کنید",
    description:
      "مثلاً «افزایش سفارش از سایت» یا «یکدست شدن اقلام برند» — همین کافی است.",
  },
  {
    icon: Clock,
    title: "زمان‌بندی را بگویید",
    description:
      "اگر عجله دارید یا زمان مشخصی برای شروع مدنظر دارید، ذکر کنید.",
  },
  {
    icon: ShieldCheck,
    title: "بودجه تقریبی کمک می‌کند",
    description:
      "بودجه اختیاری است؛ اما به ارائه پیشنهاد واقع‌بینانه و متناسب کمک می‌کند.",
  },
];

export default function RequestPage(props: PageProps<"/request">) {
  return (
    <>
      <PageHero
        eyebrow="شروع همکاری"
        title="درخواست پروژه خود را ثبت کنید"
        description="فرم زیر را تکمیل کنید؛ پس از بررسی، مسیر پیشنهادی، برآورد هزینه و زمان‌بندی برای شما آماده می‌شود. تا رسیدن به توافق، هیچ تعهدی ایجاد نمی‌شود."
      />
      <section className="py-10 md:py-14">
        <Container className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
          <div>
            <SectionHeading
              eyebrow="فرم ثبت درخواست"
              title="در سه قدم کوتاه، نیازتان را بگویید"
              description="با چند کلیک بگویید کجای کار هستید؛ خدمات مناسب را پیشنهاد می‌دهیم و شما فقط موارد لازم را نگه می‌دارید. نوشتن توضیح اختیاری است."
            />
            <div className="mt-6 rounded-xl border border-border bg-white p-6 shadow-card sm:p-8">
              <Suspense fallback={<DetailSkeleton />}>
                <RequestFormLoader searchParams={props.searchParams} />
              </Suspense>
            </div>
          </div>

          <aside className="flex flex-col gap-6">
            <div className="rounded-xl border border-border bg-white p-6 shadow-card">
              <h2 className="text-base font-bold text-foreground">
                چه چیزی آماده کنید؟
              </h2>
              <ul className="mt-4 flex flex-col gap-5">
                {preparationTips.map((tip) => {
                  const Icon = tip.icon;
                  return (
                    <li key={tip.title} className="flex items-start gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                        <Icon className="size-4.5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {tip.title}
                        </p>
                        <p className="mt-1 text-xs leading-6 text-secondary-foreground">
                          {tip.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="rounded-xl border border-border bg-white p-6 shadow-card">
              <h2 className="text-base font-bold text-foreground">
                بعد از ثبت چه می‌شود؟
              </h2>
              <p className="mt-2 text-xs leading-6 text-secondary-foreground">
                مسیر همکاری هفت مرحله دارد؛ از ثبت درخواست تا تحویل و پیگیری.
              </p>
              <Link
                href="/process"
                className="mt-3 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                مشاهده فرایند کامل
              </Link>
            </div>

            <div className="rounded-xl bg-primary p-6 text-white">
              <p className="text-sm font-bold">فقط می‌خواهید مشورت بگیرید؟</p>
              <p className="mt-2 text-xs leading-6 text-white/80">
                اگر هنوز مطمئن نیستید چه چیزی لازم دارید، فرم مشاوره ساده‌تر
                است؛ فقط وضعیت فعلی را توضیح دهید.
              </p>
              <ButtonLink
                href="/consultation"
                variant="inverse"
                size="sm"
                className="mt-4"
              >
                رفتن به فرم مشاوره
              </ButtonLink>
            </div>

            <div className="rounded-xl border border-border bg-white p-6 shadow-card">
              <h2 className="text-base font-bold text-foreground">
                حریم خصوصی
              </h2>
              <p className="mt-2 text-xs leading-6 text-secondary-foreground">
                اطلاعات شما فقط برای بررسی همین درخواست استفاده می‌شود. جزئیات
                بیشتر را در{" "}
                <Link
                  href="/privacy"
                  className="font-semibold text-primary hover:underline"
                >
                  سیاست حریم خصوصی
                </Link>{" "}
                ببینید.
              </p>
            </div>
          </aside>
        </Container>
      </section>
    </>
  );
}

async function RequestFormLoader({
  searchParams,
}: Pick<PageProps<"/request">, "searchParams">) {
  const params = await searchParams;
  const serviceSlug = readStringParam(params.service);
  const selectedServiceSlugs = (readStringParam(params.services) ?? "").split(",").filter(Boolean).slice(0, 30);
  const packageSlug = readStringParam(params.package);
  const selectedPackageSlugs = (readStringParam(params.packages) ?? "").split(",").filter(Boolean).slice(0, 10);

  const [categories, services, packages, industries] = await Promise.all([
    getCategories(),
    getServices(),
    getPackages(),
    getIndustries(),
  ]);

  const initialService =
    serviceSlug && services.some((service) => service.slug === serviceSlug)
      ? serviceSlug
      : undefined;

  const packageRecord = packageSlug
    ? packages.find((pkg) => pkg.slug === packageSlug)
    : undefined;
  const cartPackages = packages.filter((pkg) => selectedPackageSlugs.includes(pkg.slug));
  const allSelectedServiceSlugs = [...new Set([
    ...selectedServiceSlugs,
    ...cartPackages.flatMap((pkg) => pkg.includes.flatMap((item) => item.serviceSlug ? [item.serviceSlug] : [])),
  ])].filter((slug) => services.some((service) => service.slug === slug)).slice(0, 30);

  const businessTypes = [
    ...industries.map((industry) => industry.title),
    "سایر",
  ];
  const industryOptions = industries.map(({ slug, title }) => ({ slug, title }));
  const industrySlug = readStringParam(params.industry);
  const initialIndustry = industryOptions.find((industry) => industry.slug === industrySlug);
  const diagnosisParams: Record<string, string | undefined> = {
    stage: readStringParam(params.stage),
    goals: readStringParam(params.goals),
    assets: readStringParam(params.assets),
    picked: readStringParam(params.picked),
  };

  return (
    <InquiryForm
      categories={categories}
      services={services}
      businessTypes={businessTypes}
      industryOptions={industryOptions}
      initialBusinessType={initialIndustry?.title}
      initialDiagnosisParams={diagnosisParams}
      initialServiceSlug={initialService}
      initialSelectedServiceSlugs={allSelectedServiceSlugs}
      initialCartPackages={cartPackages.map(({ slug, title, includes }) => ({ slug, title, includes }))}
      initialPackage={
        packageRecord
          ? { slug: packageRecord.slug, title: packageRecord.title }
          : undefined
      }
    />
  );
}
