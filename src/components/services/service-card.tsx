import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { interactiveCardClasses } from "@/components/ui/card";
import { ConsultationChoice } from "@/components/services/consultation-choice";
import type { Service } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatServicePrice } from "@/lib/format";

interface ServiceCardProps {
  service: Service;
  categoryTitle?: string;
  className?: string;
}

export function ServiceCard({ service, categoryTitle, className }: ServiceCardProps) {
  return (
    <article className={cn(interactiveCardClasses, "flex h-full flex-col", className)}>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          {categoryTitle ? <Badge tone="accent">{categoryTitle}</Badge> : <span />}
          {service.featured ? <Badge tone="warning">پرتقاضا</Badge> : null}
        </div>
        <h3 className="mt-4 text-base font-bold text-foreground">
          <Link
            href={`/services/${service.slug}`}
            className="rounded-sm transition-colors hover:text-primary"
          >
            {service.title}
          </Link>
        </h3>
        <p className="mt-2 flex-1 text-sm leading-7 text-secondary-foreground">
          {service.summary}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-4 text-xs text-secondary-foreground">
          {service.timeline ? (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5 text-border-strong" aria-hidden="true" />
              {service.timeline}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5 font-medium text-primary">
            {formatServicePrice(service)}
          </span>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <Link
            href={`/services/${service.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-accent-hover"
          >
            جزئیات خدمت
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <ButtonLink
            href={`/request?service=${service.slug}`}
            size="sm"
            className=" px-2 text-[11px] sm:text-xs"
          >
            {service.priceType === "quote" ? "استعلام و درخواست" : "ثبت درخواست خدمت"}
          </ButtonLink>
          <ConsultationChoice label="مشاوره پیش از انتخاب" size="sm" className="px-2 text-[11px] sm:text-xs" />
        </div>
      </div>
    </article>
  );
}
