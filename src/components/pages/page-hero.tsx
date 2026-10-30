import type { ReactNode } from "react";
import Image from "next/image";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/ui/breadcrumbs";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: ReactNode;
  meta?: ReactNode;
  imageSrc?: string;
  imageQuality?: number;
  align?: "start" | "center";
  className?: string;
}

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
  actions,
  meta,
  imageSrc,
  imageQuality = 75,
  align = "start",
  className,
}: PageHeroProps) {
  return (
    <section className={cn("relative border-b border-border bg-white", imageSrc && "isolate overflow-hidden", className)}>
      {imageSrc ? (
        <>
          <Image
            src={imageSrc}
            quality={imageQuality}
            alt=""
            fill
            sizes="100vw"
            className="absolute inset-0 -z-20 object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-l from-white via-white/90 to-white/20"
          />
        </>
      ) : null}
      <Container className="relative z-10 py-10 md:py-14">
        {breadcrumbs ? <Breadcrumbs items={breadcrumbs} className="mb-6" /> : null}
        <div
          className={cn(
            "flex flex-col gap-6",
            align === "center" && "mx-auto max-w-3xl text-center",
          )}
        >
          <div className={cn("max-w-3xl", align === "center" && "mx-auto")}>
            {eyebrow ? (
              <p className="mb-2 text-sm font-semibold text-accent">{eyebrow}</p>
            ) : null}
            <h1 className="whitespace-pre-line text-2xl font-extrabold leading-snug text-foreground md:text-4xl">
              {title}
            </h1>
            {description ? (
              <p className="mt-4 text-base leading-8 text-secondary-foreground md:text-lg md:leading-9">
                {description}
              </p>
            ) : null}
            {meta ? <div className="mt-5">{meta}</div> : null}
          </div>
          {actions ? (
            <div className="flex flex-wrap items-center gap-3">{actions}</div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
