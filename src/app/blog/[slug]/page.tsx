import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowLeft, CalendarDays, Clock, UserRound } from "lucide-react";
import { ArticleBody } from "@/components/blog/article-body";
import { ArticleCard } from "@/components/blog/article-card";
import { PageHero } from "@/components/pages/page-hero";
import { DetailSkeleton } from "@/components/pages/skeletons";
import { ServiceCard } from "@/components/services/service-card";
import { ButtonLink } from "@/components/ui/button";
import { CTASection } from "@/components/ui/cta-section";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  getArticleBySlug,
  getArticles,
  getRelatedArticles,
  getServicesBySlugs,
} from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { formatPersianDate, toPersianDigits } from "@/lib/format";
import { getArticleStructuredData } from "@/lib/structured-data";
import { JsonLd } from "@/components/seo/json-ld";
import { articleImageSrc, articleSocialImageSrc } from "@/lib/covers";

export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata(
  props: PageProps<"/blog/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const article = await getArticleBySlug(slug);
  if (!article) {
    notFound();
  }
  return createPageMetadata({
    title: article.title,
    absoluteTitle: article.metaTitle,
    description: article.metaDescription ?? article.excerpt,
    path: `/blog/${article.slug}`,
    image: articleSocialImageSrc(article),
    imageAlt: `کاور مقاله: ${article.title}`,
    openGraphType: "article",
  });
}

export default function ArticlePage(props: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<Container><DetailSkeleton /></Container>}>
      <ArticleDetail params={props.params} />
    </Suspense>
  );
}

async function ArticleDetail({
  params,
}: Pick<PageProps<"/blog/[slug]">, "params">) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) {
    notFound();
  }

  const [relatedArticles, relatedServices] = await Promise.all([
    getRelatedArticles(article, 3),
    getServicesBySlugs(article.relatedServiceSlugs),
  ]);
  const faqs = article.body.flatMap((section) => section.faqs ?? []);

  return (
    <>
      <JsonLd
        data={getArticleStructuredData({
          slug: article.slug,
          title: article.title,
          description: article.metaDescription ?? article.excerpt,
          publishedAt: article.publishedAt,
          updatedAt: article.updatedAt,
          author: article.author,
          imageUrl: articleImageSrc(article),
          faqs,
        })}
      />
      <PageHero
        breadcrumbPath={`/blog/${article.slug}`}
        breadcrumbs={[
          { label: "خانه", href: "/" },
          { label: "مجله", href: "/blog" },
          { label: article.title },
        ]}
        eyebrow={article.category}
        title={article.title}
        description={article.excerpt}
        imageSrc={articleImageSrc(article)}
        imageAlt={
          article.slug === "tehran-print-packaging-expo-1405"
            ? "کاور سی‌وسومین نمایشگاه بین‌المللی چاپ و بسته‌بندی تهران، ۱۷ تا ۲۰ آذر ۱۴۰۵"
            : `کاور مقاله: ${article.title}`
        }
        meta={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-secondary-foreground">
            <span className="inline-flex items-center gap-1.5">
              <UserRound className="size-4 text-border-strong" aria-hidden="true" />
              {article.author}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-4 text-border-strong" aria-hidden="true" />
              انتشار: {formatPersianDate(article.publishedAt)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4 text-border-strong" aria-hidden="true" />
              {toPersianDigits(article.readingMinutes)} دقیقه مطالعه
            </span>
          </div>
        }
      />

      <section className="pt-4 pb-10 md:pt-5 md:pb-14">
        <Container size="wide">
          <ArticleBody article={article} />
        </Container>
      </section>

      <section className="border-y border-border bg-white py-10 md:py-14">
        <Container size="wide">
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-stretch">
            {relatedServices.length > 0 ? (
              <div className="rounded-xl border border-border bg-white p-6 shadow-card">
                <h2 className="text-base font-bold text-foreground">
                  خدمات مرتبط با این مطلب
                </h2>
                <ul className="mt-4 flex flex-col divide-y divide-border">
                  {relatedServices.map((service) => (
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
            ) : (
              <div />
            )}

            <div className="rounded-xl bg-primary p-6 text-white">
              <p className="text-sm font-bold">درباره این موضوع سؤال دارید؟</p>
              <p className="mt-2 text-sm leading-7 text-white/80">
                نیاز خود را ثبت کنید تا وضعیت کسب‌وکار شما بررسی و مسیر مناسب
                پیشنهاد شود.
              </p>
              <ButtonLink
                href="/consultation"
                variant="inverse"
                size="sm"
                className="mt-4"
              >
                درخواست مشاوره
              </ButtonLink>
            </div>
          </div>

          {relatedServices.length > 0 ? (
            <div className="mt-10">
              <SectionHeading
                eyebrow="ادامه مسیر"
                title="خدمات مرتبط"
                action={{ label: "همه خدمات", href: "/services" }}
              />
              <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {relatedServices.slice(0, 3).map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))}
              </div>
            </div>
          ) : null}
        </Container>
      </section>

      <section className="py-10 md:py-14">
        <Container size="wide">
          <SectionHeading
            eyebrow="مطالب بیشتر"
            title="مقالات مرتبط"
            action={{ label: "همه مقالات", href: "/blog" }}
          />
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {relatedArticles.map((item) => (
              <ArticleCard key={item.id} article={item} />
            ))}
          </div>
        </Container>
      </section>

      <CTASection
        title={
          article.primaryCta?.href.includes("business-card")
            ? "آماده سفارش کارت ویزیت هستید؟"
            : article.primaryCta
              ? "می‌خواهید سفارش چاپ را شروع کنید؟"
              : "می‌خواهید این موضوع در کسب‌وکار شما اجرا شود؟"
        }
        description={
          article.primaryCta?.href.includes("business-card")
            ? "جنس، تیراژ و مشخصات چاپ را بررسی کنید یا برای طراحی و چاپ هماهنگ مشاوره بگیرید."
            : article.primaryCta
              ? "تیراژ، متریال و مشخصات چاپ را بررسی کنید یا برای هماهنگی طراحی و چاپ مشاوره بگیرید."
              : "نیاز خود را ثبت کنید؛ بر اساس وضعیت فعلی، مسیر اجرا و برآورد آماده می‌شود."
        }
        primaryAction={
          article.primaryCta
            ? {
                label: article.primaryCta.label,
                href: article.primaryCta.href,
              }
            : { label: "ثبت درخواست پروژه", href: "/request" }
        }
        secondaryAction={{ label: "درخواست مشاوره", href: "/consultation" }}
      />
    </>
  );
}
