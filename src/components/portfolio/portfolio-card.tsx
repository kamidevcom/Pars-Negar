import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { interactiveCardClasses } from "@/components/ui/card";
import type { PortfolioProject } from "@/lib/types";
import { cn } from "@/lib/utils";

interface PortfolioCardProps {
  project: PortfolioProject;
  categoryTitle?: string;
  className?: string;
}

export function PortfolioCard({ project, categoryTitle, className }: PortfolioCardProps) {
  return (
    <article className={cn(interactiveCardClasses, "flex h-full flex-col overflow-hidden", className)}>
      <Link
        href={`/portfolio/${project.slug}`}
        className="flex h-full flex-col rounded-xl"
        aria-label={`مشاهده جزئیات ${project.title}`}
      >
        {project.imageUrl ? <Image src={project.imageUrl} alt={`تصویر بازسازی‌شده از پروژهٔ ${project.title}`} width={1440} height={960} className="h-44 w-full shrink-0 object-cover" /> : null}
        <div className="flex flex-1 flex-col p-5">
          <div className="flex flex-wrap items-center gap-2">
            {categoryTitle ? <Badge tone="accent">{categoryTitle}</Badge> : null}
            <Badge>{project.projectType}</Badge>
          </div>
          <h3 className="mt-3 text-base font-bold text-foreground">{project.title}</h3>
          <p className="mt-2 flex-1 text-sm leading-7 text-secondary-foreground">
            {project.summary}
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
            مطالعه پروژه
            <ArrowLeft className="size-4" aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  );
}
