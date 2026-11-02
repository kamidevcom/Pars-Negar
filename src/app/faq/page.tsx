import Link from "next/link";
import { Suspense } from "react";
import { FAQAccordion } from "@/components/faq/faq-accordion";
import { FAQCoverMotion } from "@/components/faq/faq-cover-motion";
import { PageHero } from "@/components/pages/page-hero";
import { FilterBarSkeleton } from "@/components/pages/skeletons";
import { ButtonLink } from "@/components/ui/button";
import { CTASection } from "@/components/ui/cta-section";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterBar, type FilterChip } from "@/components/ui/filter-bar";
import { SectionHeading } from "@/components/ui/section-heading";
import { getContactConfiguration, getFaqs } from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { buildFilterHref, readStringParam } from "@/lib/search-params";
import { toPersianDigits } from "@/lib/format";
import type { FAQCategorySlug } from "@/lib/types";
import { JsonLd } from "@/components/seo/json-ld";
import { getFaqPageStructuredData } from "@/lib/structured-data";

export const metadata = createPageMetadata({
  title: "پرسش‌های متداول",
  description:
    "پاسخ پرسش‌های رایج درباره خدمات، قیمت‌گذاری، فرایند همکاری و پشتیبانی پس از تحویل در پارس نگار.",
  path: "/faq",
});

const groupLabels: Record<FAQCategorySlug, string> = {
  general: "عمومی",
  "services-pricing": "خدمات و قیمت‌گذاری",
  "process-timeline": "فرایند و زمان‌بندی",
  "support-followup": "پشتیبانی و پیگیری",
};

const groupOrder: FAQCategorySlug[] = [
  "general",
  "services-pricing",
  "process-timeline",
  "support-followup",
];

export default function FAQPage(props: PageProps<"/faq">) {
  return (
    <>
      <PageHero
        imageSrc="/images/covers/pages/faq.webp"
        visualOverlay={<FAQCoverMotion />}
        eyebrow="پرسش‌های متداول"
        title="پاسخ پرسش‌های رایج"
        description="اگر پرسش شما در این فهرست نبود، از طریق فرم مشاوره یا صفحه تماس مطرح کنید؛ پاسخ در همین صفحه یا به‌صورت مستقیم ارائه می‌شود."
      />
      <section className="py-10 md:py-14">
        <Container className="max-w-4xl">
          <Suspense fallback={<FilterBarSkeleton />}>
            <FAQExplorer searchParams={props.searchParams} />
          </Suspense>
        </Container>
      </section>
      <CTASection
        title="پاسخ سؤال خود را پیدا نکردید؟"
        description="سؤال خود را با جزئیات مطرح کنید تا در سریع‌ترین زمان پاسخ بگیرید."
        primaryAction={{ label: "درخواست مشاوره", href: "/consultation" }}
        secondaryAction={{ label: "تماس با ما", href: "/contact" }}
      />
    </>
  );
}

async function FAQExplorer({
  searchParams,
}: Pick<PageProps<"/faq">, "searchParams">) {
  const params = await searchParams;
  const activeGroup = readStringParam(params.group) as
    | FAQCategorySlug
    | undefined;

  const validGroup = activeGroup && groupOrder.includes(activeGroup) ? activeGroup : undefined;

  const [faqs, contactConfig] = await Promise.all([getFaqs(), getContactConfiguration()]);
  const publicFaqs = faqs.filter((faq) => !faq.serviceSlug && !faq.packageSlug);
  const faqSchema = getFaqPageStructuredData(
    validGroup ? publicFaqs.filter((faq) => faq.category === validGroup) : publicFaqs,
  );

  const chips: FilterChip[] = [
    {
      label: "همه پرسش‌ها",
      href: buildFilterHref("/faq", {}, { group: undefined }),
      active: !validGroup,
    },
    ...groupOrder.map((group) => ({
      label: groupLabels[group],
      href: buildFilterHref("/faq", {}, { group }),
      active: validGroup === group,
    })),
  ];

  const visibleGroups = validGroup ? [validGroup] : groupOrder;

  return (
    <div className="flex flex-col gap-10">
      {faqSchema ? <JsonLd data={faqSchema} /> : null}
      <FilterBar
        chipsLabel="دسته پرسش"
        chips={chips}
        resultSummary={
          validGroup
            ? `${toPersianDigits(
                publicFaqs.filter((faq) => faq.category === validGroup).length,
              )} پرسش در دسته «${groupLabels[validGroup]}»`
            : `${toPersianDigits(publicFaqs.length)} پرسش و پاسخ در دسترس است`
        }
      />

      {visibleGroups.map((group) => {
        const groupFaqs = publicFaqs.filter((faq) => faq.category === group);
        if (groupFaqs.length === 0) {
          return (
            <EmptyState
              key={group}
              title="پرسشی در این دسته ثبت نشده"
              description="این بخش نمایشی است؛ برای مطرح کردن پرسش خود از فرم مشاوره استفاده کنید."
              action={{ label: "درخواست مشاوره", href: "/consultation" }}
            />
          );
        }
        return (
          <div key={group}>
            <SectionHeading
              as="h2"
              eyebrow={validGroup ? undefined : "دسته‌بندی"}
              title={groupLabels[group]}
            />
            <FAQAccordion items={groupFaqs} className="mt-5" />
          </div>
        );
      })}

      <div className="rounded-xl border border-border bg-muted/40 p-6">
        <p className="text-sm font-bold text-foreground">
          راه‌های دیگر طرح پرسش
        </p>
        <p className="mt-2 text-sm leading-7 text-secondary-foreground">
          {contactConfig.hours} همچنین می‌توانید از فرم‌های زیر استفاده کنید:
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <ButtonLink href="/consultation" size="sm">
            فرم مشاوره
          </ButtonLink>
          <ButtonLink href="/contact" size="sm" variant="secondary">
            صفحه تماس
          </ButtonLink>
          <Link
            href="/process"
            className="inline-flex items-center px-1 text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            مشاهده فرایند همکاری
          </Link>
        </div>
      </div>
    </div>
  );
}
