import Link from "next/link";
import Image from "next/image";
import { serviceCoverSrc } from "@/lib/covers";
import { ArrowLeft, Clock, CreditCard, Monitor, PenTool } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { interactiveCardClasses } from "@/components/ui/card";
import { ConsultationChoice } from "@/components/services/consultation-choice";
import type { Service } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatServicePrice } from "@/lib/format";
import { AddServiceButton } from "@/components/services/service-order-cart";

const serviceArtwork: Partial<Record<string, { icon: typeof CreditCard; label: string; kind: "card" | "logo" | "web" }>> = {
  "business-card-design": { icon: CreditCard, label: "کارت ویزیت", kind: "card" },
  "business-card-print": { icon: CreditCard, label: "کارت ویزیت", kind: "card" },
  "logo-design": { icon: PenTool, label: "طراحی لوگو", kind: "logo" },
  "visual-identity": { icon: PenTool, label: "هویت بصری و لوگو", kind: "logo" },
  "brand-redesign": { icon: PenTool, label: "بازطراحی لوگو", kind: "logo" },
  "corporate-website": { icon: Monitor, label: "طراحی وب‌سایت", kind: "web" },
  "service-business-website": { icon: Monitor, label: "طراحی وب‌سایت", kind: "web" },
  "landing-page": { icon: Monitor, label: "طراحی صفحهٔ وب", kind: "web" },
  "ecommerce-website": { icon: Monitor, label: "فروشگاه اینترنتی", kind: "web" },
  "website-maintenance": { icon: Monitor, label: "نگهداری وب‌سایت", kind: "web" },
};

interface ServiceCardProps {
  service: Service;
  categoryTitle?: string;
  className?: string;
}

export function ServiceCard({ service, categoryTitle, className }: ServiceCardProps) {
  const artwork = serviceArtwork[service.slug];

  return (
    <article className={cn(interactiveCardClasses, "service-list-card relative isolate flex h-full flex-col overflow-visible", artwork && `service-card--${artwork.kind}`, className)}>
      <Link
        href={`/services/${service.slug}`}
        aria-label={`مشاهده ${service.title}`}
        className="relative block h-28 shrink-0 overflow-hidden rounded-t-xl bg-blue-50"
      >
        <Image
          src={serviceCoverSrc(service.slug)}
          alt=""
          fill
          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
          className="object-cover"
        />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          {categoryTitle ? <Badge tone="accent">{categoryTitle}</Badge> : <span />}
          {service.featured ? <Badge tone="warning">پرتقاضا</Badge> : null}
        </div>
        <h3 className="mt-5 text-xl font-extrabold leading-8 text-primary md:text-[22px]">
          <Link
            href={`/services/${service.slug}`}
            className="rounded-sm transition-colors hover:text-primary"
          >
            {service.title}
          </Link>
        </h3>
        <p className="mt-2 flex-1 text-sm leading-7 text-slate-600">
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
            className="service-card-primary px-2 text-[11px] sm:text-xs"
          >
            {service.priceType === "quote" ? "استعلام و درخواست" : "ثبت درخواست خدمت"}
          </ButtonLink>
          <ConsultationChoice label="مشاوره پیش از انتخاب" size="sm" className="px-2 text-[11px] sm:text-xs" />
        </div>
      </div>
      <AddServiceButton service={service} />
    </article>
  );
}
