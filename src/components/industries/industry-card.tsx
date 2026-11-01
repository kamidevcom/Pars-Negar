import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Rocket,
  Scissors,
  Store,
  Wrench,
} from "lucide-react";
import { interactiveCardClasses } from "@/components/ui/card";
import type { Industry } from "@/lib/types";
import { cn } from "@/lib/utils";

export const industryIcons = {
  building: Building2,
  scissors: Scissors,
  wrench: Wrench,
  store: Store,
  rocket: Rocket,
} as const;

interface IndustryCardProps {
  industry: Industry;
  className?: string;
}

export function IndustryCard({ industry, className }: IndustryCardProps) {
  const Icon = industryIcons[industry.icon];
  return (
    <article className={cn(interactiveCardClasses, "h-full", className)}>
      <Link
        href={`/industries/${industry.slug}`}
        className="flex h-full flex-col rounded-xl p-5"
      >
        <span className="flex size-11 items-center justify-center rounded-lg bg-muted text-primary">
          <Icon className="size-5.5" aria-hidden="true" />
        </span>
        <h3 className="mt-4 text-base font-bold text-foreground">{industry.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-7 text-secondary-foreground">
          {industry.summary}
        </p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
          مشاهده پیشنهادها
          <ArrowLeft className="size-4" aria-hidden="true" />
        </span>
      </Link>
    </article>
  );
}
