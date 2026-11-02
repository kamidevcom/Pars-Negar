import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowLeft, CalendarDays, Clock, UserRound } from "lucide-react";
import { ArticleCard } from "@/components/blog/article-card";
import { PageHero } from "@/components/pages/page-hero";
import { DetailSkeleton } from "@/components/pages/skeletons";
import { ServiceCard } from "@/components/services/service-card";
import { Badge } from "@/components/ui/badge";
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
import { articleCoverSrc } from "@/lib/covers";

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
    return createPageMetadata({ title: "مقاله پیدا نشد", path: "/blog" });
  }
  return createPageMetadata({
    title: article.title,
    description: article.excerpt,
    path: `/blog/${article.slug}`,
    image: article.imageUrl,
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

  return (
    <>
      <JsonLd
        data={getArticleStructuredData({
          slug: article.slug,
          title: article.title,
          description: article.excerpt,
          publishedAt: article.publishedAt,
          updatedAt: article.updatedAt,
          author: article.author,
          imageUrl: article.imageUrl,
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
        imageSrc={article.imageUrl?.startsWith("/") ? article.imageUrl : articleCoverSrc(article.category)}
        meta={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-secondary-foreground">
            <span className="inline-flex items-center gap-1.5">
              <UserRound className="size-4 text-border-strong" aria-hidden="true" />
              {article.author}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-4 text-border-strong" aria-hidden="true" />
              {formatPersianDate(article.publishedAt)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4 text-border-strong" aria-hidden="true" />
              {toPersianDigits(article.readingMinutes)} دقیقه مطالعه
            </span>
          </div>
        }
      />

      <section className="py-10 md:py-14">
        <Container className="grid gap-10 lg:grid-cols-[1.7fr_1fr] lg:gap-14">
          <article className="article-body">
            {article.body.map((section) => (
              <section key={section.heading} className="mb-10">
                <h2>{section.heading}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {section.list && section.list.length > 0 ? (
                  <ul>
                    {section.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}

            <div className="mt-10 rounded-xl border border-border bg-muted/40 p-5">
              <p className="text-xs leading-7 text-secondary-foreground">
                این مطلب در چارچوب محتوای نمایشی وب‌سایت منتشر شده است و صرفاً
                جنبه آموزشی و معرفی ساختار دارد. برای تصمیم‌گیری درباره پروژه
                خود، از فرم مشاوره استفاده کنید.
              </p>
            </div>
          </article>

          <aside className="flex flex-col gap-6">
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
            ) : null}

            <div className="rounded-xl bg-primary p-6 text-white">
              <p className="text-sm font-bold">درباره این موضوع سؤال دارید؟</p>
              <p className="mt-2 text-xs leading-6 text-white/80">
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
          </aside>
        </Container>
      </section>

      {relatedServices.length > 0 ? (
        <section className="border-y border-border bg-white py-10 md:py-14">
          <Container>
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
          </Container>
        </section>
      ) : null}

      <section className="py-10 md:py-14">
        <Container>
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
          <div className="mt-6">
            <Badge tone="accent">محتوای نمایشی</Badge>
          </div>
        </Container>
      </section>

      <CTASection
        title="می‌خواهید این موضوع در کسب‌وکار شما اجرا شود؟"
        description="نیاز خود را ثبت کنید؛ بر اساس وضعیت فعلی، مسیر اجرا و برآورد آماده می‌شود."
        primaryAction={{ label: "ثبت درخواست پروژه", href: "/request" }}
        secondaryAction={{ label: "درخواست مشاوره", href: "/consultation" }}
      />
    </>
  );
}
