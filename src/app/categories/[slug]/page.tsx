import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/pages/page-hero";
import { DetailSkeleton } from "@/components/pages/skeletons";
import { PackageCard } from "@/components/packages/package-card";
import { ServiceGrid } from "@/components/services/service-grid";
import { ButtonLink } from "@/components/ui/button";
import { CTASection } from "@/components/ui/cta-section";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  getCategories,
  getCategoryBySlug,
  getPackages,
  getServicesByCategory,
} from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { toPersianDigits } from "@/lib/format";
import { categoryCoverSrc } from "@/lib/covers";

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata(
  props: PageProps<"/categories/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    return createPageMetadata({ title: "دسته خدمت پیدا نشد", path: "/services" });
  }
  return createPageMetadata({
    title: `${category.title} | دسته‌بندی خدمات`,
    description: category.summary,
    path: `/categories/${category.slug}`,
  });
}

export default function CategoryPage(props: PageProps<"/categories/[slug]">) {
  return (
    <Suspense fallback={<Container><DetailSkeleton /></Container>}>
      <CategoryDetail params={props.params} />
    </Suspense>
  );
}

async function CategoryDetail({
  params,
}: Pick<PageProps<"/categories/[slug]">, "params">) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    notFound();
  }

  const [services, packages, allCategories] = await Promise.all([
    getServicesByCategory(category.slug),
    getPackages(),
    getCategories(),
  ]);

  const serviceSlugsInCategory = new Set(services.map((service) => service.slug));
  const relatedPackages = packages.filter((pkg) =>
    pkg.includes.some(
      (item) => item.serviceSlug && serviceSlugsInCategory.has(item.serviceSlug),
    ),
  );

  const siblingCategories = allCategories.filter((item) => item.slug !== category.slug);

  return (
    <>
      <PageHero
        breadcrumbPath={`/categories/${category.slug}`}
        breadcrumbs={[
          { label: "خانه", href: "/" },
          { label: "خدمات", href: "/services" },
          { label: category.title },
        ]}
        eyebrow="دسته‌بندی خدمات"
        title={category.title}
        description={category.summary}
        imageSrc={categoryCoverSrc(category.slug)}
        actions={
          <>
            <ButtonLink href="/consultation">مشورت درباره این دسته</ButtonLink>
            <ButtonLink href="/packages" variant="secondary">
              بسته‌های مرتبط
            </ButtonLink>
          </>
        }
        meta={
          <Link
            href={`/services?category=${category.slug}`}
            className="text-sm font-semibold text-accent underline-offset-4 hover:text-primary hover:underline"
          >
            فیلتر فهرست خدمات بر اساس این دسته
          </Link>
        }
      />

      <section className="py-10 md:py-14">
        <Container>
          <SectionHeading
            eyebrow="خدمات این دسته"
            title={`${toPersianDigits(services.length)} خدمت در حوزه ${category.shortTitle}`}
            description="هر خدمت به‌تنهایی قابل سفارش است؛ در صورت نیاز می‌توانید چند خدمت را در قالب یک پروژه یا بسته سفارش دهید."
          />
          <div className="mt-8">
            <ServiceGrid
              services={services}
              categoryTitles={{ [category.slug]: category.title }}
            />
          </div>
        </Container>
      </section>

      {relatedPackages.length > 0 ? (
        <section className="border-y border-border bg-white py-10 md:py-14">
          <Container>
            <SectionHeading
              eyebrow="بسته‌های پیشنهادی"
              title="خرید این خدمات در قالب بسته"
              description="اگر چند خدمت از این دسته نیاز دارید، بسته‌ها با قیمت‌گذاری هماهنگ‌تر و فرایند منسجم‌تر ارائه می‌شوند."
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
          <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-12">
            <div>
              <SectionHeading
                as="h2"
                title="این دسته برای چه کسب‌وکارهایی مناسب است؟"
              />
              <div className="mt-4 flex flex-col gap-3">
                {category.description.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="text-base leading-9 text-secondary-foreground"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
            <div>
              <SectionHeading as="h2" title="دسته‌های دیگر" />
              <ul className="mt-4 flex flex-col divide-y divide-border rounded-xl border border-border bg-white shadow-card">
                {siblingCategories.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/categories/${item.slug}`}
                      className="flex items-center justify-between gap-4 px-5 py-4 text-sm font-medium text-foreground transition-colors hover:text-primary"
                    >
                      {item.title}
                      <span className="text-xs text-secondary-foreground">
                        {item.shortTitle}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      <CTASection
        title={`برای ${category.shortTitle} چه چیزی لازم دارید؟`}
        description="نیاز خود را توضیح دهید؛ ترکیب پیشنهادی خدمات این دسته برای کسب‌وکار شما مشخص می‌شود."
        primaryAction={{ label: "ثبت درخواست", href: "/request" }}
        secondaryAction={{ label: "مشاهده همه خدمات", href: "/services" }}
      />
    </>
  );
}
