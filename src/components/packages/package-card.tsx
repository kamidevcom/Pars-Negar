import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Package as PackageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { interactiveCardClasses } from "@/components/ui/card";
import { ConsultationChoice } from "@/components/services/consultation-choice";
import type { Package } from "@/lib/types";
import { cn } from "@/lib/utils";
import { packageCoverSrc } from "@/lib/covers";

interface PackageCardProps {
  pkg: Package;
  className?: string;
}

function formatPrice(pricingNote: string): string {
  return pricingNote;
}

export function PackageCard({ pkg, className }: PackageCardProps) {
  return (
    <article className={cn(interactiveCardClasses, "flex h-full flex-col", className)}>
      <div className="relative aspect-[16/9] overflow-hidden rounded-t-xl bg-slate-100">
        <Image
          src={packageCoverSrc(pkg.slug)}
          alt=""
          fill
          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 50vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="flex size-10 items-center justify-center rounded-lg bg-accent-soft text-primary">
            <PackageIcon className="size-5" aria-hidden="true" />
          </span>
          {pkg.featured ? <Badge tone="accent">بسته پیشنهادی</Badge> : null}
        </div>
        <h3 className="mt-4 text-lg font-bold text-foreground">
          <Link
            href={`/packages/${pkg.slug}`}
            className="rounded-sm transition-colors hover:text-primary"
          >
            {pkg.title}
          </Link>
        </h3>
        <p className="mt-1 text-sm font-medium text-accent">{pkg.tagline}</p>
        <p className="mt-3 flex-1 text-sm leading-7 text-secondary-foreground">
          {pkg.summary}
        </p>
        <ul className="mt-4 flex flex-col gap-1.5 border-t border-border pt-4">
          {pkg.includes.slice(0, 3).map((item) => (
            <li
              key={item.title}
              className="flex items-start gap-2 text-sm text-secondary-foreground"
            >
              <span
                className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent"
                aria-hidden="true"
              />
              {item.title}
            </li>
          ))}
          {pkg.includes.length > 3 ? (
            <li className="text-xs text-secondary-foreground">
              و {pkg.includes.length - 3} قلم دیگر…
            </li>
          ) : null}
        </ul>
      </div>
      <div className="rounded-b-xl border-t border-border bg-muted/50 px-5 py-4">
        <div className="flex items-center justify-between gap-3 text-xs leading-6 text-secondary-foreground">
          <span>{formatPrice(pkg.pricingNote)}</span>
          <Link
            href={`/packages/${pkg.slug}`}
            className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-primary transition-colors hover:text-accent-hover"
          >
            جزئیات بسته
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <ButtonLink
            href={`/request?package=${pkg.slug}`}
            size="sm"
            className=" px-2 text-[11px] sm:text-xs"
          >
            ثبت درخواست بسته
          </ButtonLink>
          <ConsultationChoice label="مشورت پیش از انتخاب" size="sm" className="px-2 text-[11px] sm:text-xs" />
        </div>
      </div>
    </article>
  );
}
