import type { ReactNode } from "react";
import Image from "next/image";
import { ArrowUpLeft, Sparkles } from "lucide-react";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/ui/breadcrumbs";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";
import { absoluteSiteUrl } from "@/lib/structured-data";
import { JsonLd } from "@/components/seo/json-ld";

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  breadcrumbPath?: string;
  actions?: ReactNode;
  meta?: ReactNode;
  imageSrc?: string;
  imageAlt?: string;
  imageQuality?: number;
  visualOverlay?: ReactNode;
  visualContent?: ReactNode;
  align?: "start" | "center";
  className?: string;
}

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
  breadcrumbPath,
  actions,
  meta,
  imageSrc,
  imageAlt,
  imageQuality = 80,
  visualOverlay,
  visualContent,
  align = "start",
  className,
}: PageHeroProps) {
  return (
    <>
      {breadcrumbs?.length ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: breadcrumbs.map((item, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: item.label,
              item: absoluteSiteUrl(
                index === breadcrumbs.length - 1
                  ? breadcrumbPath ?? item.href ?? "/"
                  : item.href ?? "/",
              ),
            })),
          }}
        />
      ) : null}
      <section className={cn("page-hero", className)}>
        <Container className="relative py-5 md:py-7">
          {breadcrumbs ? <Breadcrumbs items={breadcrumbs} className="mb-4" /> : null}
          <div
            className={cn(
              "page-hero__panel",
              imageSrc && "page-hero__panel--covered",
              align === "center" && "page-hero__panel--center",
            )}
          >
            <div className="page-hero__copy">
              {eyebrow ? (
                <p className="page-hero__eyebrow">
                  <Sparkles className="size-4" aria-hidden="true" />
                  {eyebrow}
                </p>
              ) : null}
              <h1 className="page-hero__title">{title}</h1>
              {description ? <p className="page-hero__description">{description}</p> : null}
              {meta ? <div className="page-hero__meta">{meta}</div> : null}
              {actions ? <div className="page-hero__actions">{actions}</div> : null}
            </div>
            {imageSrc ? (
              <div className="page-hero__visual" aria-hidden={imageAlt ? undefined : true}>
                {visualContent ?? <Image
                  src={imageSrc}
                  quality={imageQuality}
                  alt={imageAlt ?? ""}
                  fill
                  sizes="(max-width: 768px) 100vw, 56vw"
                  className="page-hero__image"
                  priority
                />}
                <div className="page-hero__image-glow" />
                {visualOverlay}
                <div className="page-hero__visual-label" aria-hidden="true">
                  <span className="page-hero__visual-mark" />
                  پارس نگار
                </div>
              </div>
            ) : (
              <div className="page-hero__ornament" aria-hidden="true">
                <span className="page-hero__ornament-ring page-hero__ornament-ring--one" />
                <span className="page-hero__ornament-ring page-hero__ornament-ring--two" />
                <span className="page-hero__ornament-dot" />
                <ArrowUpLeft className="page-hero__ornament-arrow" />
              </div>
            )}
          </div>
        </Container>
      </section>
    </>
  );
}
