import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowLeft, Info } from "lucide-react";
import { PageHero } from "@/components/pages/page-hero";
import { DetailSkeleton } from "@/components/pages/skeletons";
import { PortfolioCard } from "@/components/portfolio/portfolio-card";
import { ServiceCard } from "@/components/services/service-card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { CTASection } from "@/components/ui/cta-section";
import { CheckList } from "@/components/ui/check-list";
import { Container } from "@/components/ui/container";
import { PlaceholderVisual } from "@/components/ui/placeholder-visual";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  getCategoryBySlug,
  getPortfolioProjectBySlug,
  getPortfolioProjects,
  getServicesBySlugs,
} from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { categoryCoverSrc } from "@/lib/covers";

export async function generateStaticParams() {
  const projects = await getPortfolioProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata(
  props: PageProps<"/portfolio/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const project = await getPortfolioProjectBySlug(slug);
  if (!project) {
    return createPageMetadata({ title: "پروژه پیدا نشد", path: "/portfolio" });
  }
  return createPageMetadata({
    title: project.title,
    description: project.summary,
    path: `/portfolio/${project.slug}`,
  });
}

export default function PortfolioDetailPage(props: PageProps<"/portfolio/[slug]">) {
  return (
    <Suspense fallback={<Container><DetailSkeleton /></Container>}>
      <PortfolioDetail params={props.params} />
    </Suspense>
  );
}

async function PortfolioDetail({
  params,
}: Pick<PageProps<"/portfolio/[slug]">, "params">) {
  const { slug } = await params;
  const project = await getPortfolioProjectBySlug(slug);
  if (!project) {
    notFound();
  }

  const [category, deliveredServices, allProjects] = await Promise.all([
    getCategoryBySlug(project.categorySlug),
    getServicesBySlugs(project.servicesDelivered),
    getPortfolioProjects(),
  ]);

  const relatedProjects = allProjects
    .filter(
      (item) =>
        item.slug !== project.slug &&
        item.categorySlug === project.categorySlug,
    )
    .slice(0, 3);

  const otherProjects =
    relatedProjects.length > 0
      ? relatedProjects
      : allProjects.filter((item) => item.slug !== project.slug).slice(0, 3);

  return (
    <>
      <PageHero
        breadcrumbPath={`/portfolio/${project.slug}`}
        breadcrumbs={[
          { label: "خانه", href: "/" },
          { label: "نمونه‌کارها", href: "/portfolio" },
          { label: project.title },
        ]}
        eyebrow={category?.title ?? "نمونه‌کار"}
        title={project.title}
        description={project.summary}
        imageSrc={project.imageUrl?.startsWith("/") ? project.imageUrl : categoryCoverSrc(project.categorySlug)}
        actions={
          <>
            <ButtonLink href="/request">پروژه‌ای مشابه می‌خواهم</ButtonLink>
            <ButtonLink href="/consultation" variant="secondary">
              مشاوره پیش از شروع
            </ButtonLink>
          </>
        }
        meta={
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{project.projectType}</Badge>
            <Badge>سال {project.year}</Badge>
            {project.isDemonstration ? (
              <Badge tone="warning">نمونه نمایشی</Badge>
            ) : null}
          </div>
        }
      />

      <section className="py-10 md:py-14">
        <Container className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
          <div>
            {project.isDemonstration ? (
              <div className="mb-8 flex items-start gap-3 rounded-xl border border-warning/30 bg-warning-soft/50 p-4">
                <Info className="mt-0.5 size-4.5 shrink-0 text-warning" aria-hidden="true" />
                <p className="text-sm leading-7 text-foreground">
                  این پروژه نمایشی است و برای نشان دادن ساختار کار تهیه شده؛
                  به معنای همکاری با یک مشتری واقعی یا ادعای نتیجه مشخص نیست.
                </p>
              </div>
            ) : null}

            <PlaceholderVisual
              visual={project.visual}
              className="h-56 w-full rounded-xl sm:h-72"
            />

            <div className="mt-10">
              <SectionHeading as="h2" eyebrow="مسئله" title="پروژه با چه وضعیتی شروع شد؟" />
              <div className="mt-4 flex flex-col gap-3">
                {project.problem.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="text-base leading-9 text-secondary-foreground"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            <div className="mt-12">
              <SectionHeading as="h2" eyebrow="اهداف" title="چه چیزی باید محقق می‌شد؟" />
              <div className="mt-4">
                <CheckList items={project.objectives} />
              </div>
            </div>

            <div className="mt-12">
              <SectionHeading
                as="h2"
                eyebrow="راهکار"
                title="چه کاری انجام شد؟"
              />
              <div className="mt-4 flex flex-col gap-3">
                {project.solution.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="text-base leading-9 text-secondary-foreground"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            <div className="mt-12">
              <SectionHeading
                as="h2"
                eyebrow="خروجی‌ها"
                title="چه چیزهایی تحویل داده شد؟"
              />
              <div className="mt-4 flex flex-wrap gap-2.5">
                {deliveredServices.map((service) => (
                  <Link key={service.id} href={`/services/${service.slug}`}>
                    <Badge tone="accent">{service.title}</Badge>
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-12">
              <SectionHeading
                as="h2"
                eyebrow="نتیجه"
                title="پروژه به چه نقطه‌ای رسید؟"
              />
              <div className="mt-4">
                <CheckList items={project.outcome} tone="success" />
              </div>
              <p className="mt-4 text-xs leading-6 text-secondary-foreground">
                یادآوری: این پروژه نمایشی است؛ نتایج قابل اندازه‌گیری واقعی پس
                از اجرای پروژه‌های واقعی منتشر می‌شود.
              </p>
            </div>
          </div>

          <aside className="flex flex-col gap-6">
            <div className="rounded-xl border border-border bg-white p-6 shadow-card">
              <h2 className="text-base font-bold text-foreground">در یک نگاه</h2>
              <dl className="mt-4 flex flex-col gap-4 text-sm">
                <div>
                  <dt className="text-xs text-secondary-foreground">نوع پروژه</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {project.projectType}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-secondary-foreground">حوزه</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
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
                <div>
                  <dt className="text-xs text-secondary-foreground">سال</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {project.year}
                  </dd>
                </div>
              </dl>
              <ButtonLink href="/request" className="mt-5 w-full">
                پروژه‌ای مشابه می‌خواهم
              </ButtonLink>
            </div>

            <div className="rounded-xl bg-primary p-6 text-white">
              <p className="text-sm font-bold">سؤال درباره این نوع پروژه دارید؟</p>
              <p className="mt-2 text-xs leading-6 text-white/80">
                دامنه کار، هزینه و زمان‌بندی را در قالب مشاوره بررسی می‌کنیم.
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

      {deliveredServices.length > 0 ? (
        <section className="border-y border-border bg-white py-10 md:py-14">
          <Container>
            <SectionHeading
              eyebrow="خدمات استفاده‌شده"
              title="خدمات مرتبط با این پروژه"
              action={{ label: "همه خدمات", href: "/services" }}
            />
            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {deliveredServices.slice(0, 3).map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      <section className="py-10 md:py-14">
        <Container>
          <SectionHeading
            eyebrow="ادامه بگردید"
            title="پروژه‌های دیگر"
            action={{ label: "همه نمونه‌کارها", href: "/portfolio" }}
          />
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {otherProjects.map((item) => (
              <PortfolioCard key={item.id} project={item} />
            ))}
          </div>
          <Link
            href="/portfolio"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            بازگشت به فهرست نمونه‌کارها
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        </Container>
      </section>

      <CTASection
        title="پروژه شما می‌تواند از همین‌جا شروع شود"
        description="نیاز خود را ثبت کنید؛ دامنه کار و برآورد برای شما آماده می‌شود."
        primaryAction={{ label: "ثبت درخواست پروژه", href: "/request" }}
        secondaryAction={{ label: "درخواست مشاوره", href: "/consultation" }}
      />
    </>
  );
}
