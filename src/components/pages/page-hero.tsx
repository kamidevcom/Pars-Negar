import type { ReactNode } from "react";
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
  align = "start",
  className,
}: PageHeroProps) {
  return (
    <section className={cn("border-b border-border bg-white", className)}>
      <Container className="py-10 md:py-14">
        {breadcrumbs ? <Breadcrumbs items={breadcrumbs} className="mb-6" /> : null}
        <div
          className={cn(
            "flex flex-col gap-6",
            align === "center" && "mx-auto max-w-3xl text-center",
            actions && "md:flex-row md:items-end md:justify-between",
          )}
        >
          <div className={cn("max-w-3xl", align === "center" && "mx-auto")}>
            {eyebrow ? (
              <p className="mb-2 text-sm font-semibold text-accent">{eyebrow}</p>
            ) : null}
            <h1 className="text-2xl font-extrabold leading-snug text-foreground md:text-4xl">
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
            <div className="flex flex-wrap items-center gap-3 md:shrink-0">{actions}</div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
