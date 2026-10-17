import Link from "next/link";
import { ArrowLeft, Globe, Palette, Printer, Workflow } from "lucide-react";
import { interactiveCardClasses } from "@/components/ui/card";
import { toPersianDigits } from "@/lib/format";
import type { ServiceCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

const iconMap = {
  palette: Palette,
  printer: Printer,
  globe: Globe,
  workflow: Workflow,
} as const;

interface CategoryCardProps {
  category: ServiceCategory;
  serviceCount?: number;
  className?: string;
}

export function CategoryCard({ category, serviceCount, className }: CategoryCardProps) {
  const Icon = iconMap[category.icon];
  return (
    <article className={cn(interactiveCardClasses, "flex h-full flex-col", className)}>
      <Link
        href={`/categories/${category.slug}`}
        className="flex flex-1 flex-col rounded-xl p-5"
      >
        <span className="flex size-12 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <h3 className="mt-4 text-base font-bold text-foreground">{category.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-7 text-secondary-foreground">
          {category.summary}
        </p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
          {serviceCount !== undefined
            ? `${toPersianDigits(serviceCount)} خدمت در این دسته`
            : "مشاهده خدمات"}
          <ArrowLeft className="size-4" aria-hidden="true" />
        </span>
      </Link>
    </article>
  );
}
