import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, CalendarDays, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { interactiveCardClasses } from "@/components/ui/card";
import { formatPersianDate, toPersianDigits } from "@/lib/format";
import type { Article } from "@/lib/types";
import { cn } from "@/lib/utils";
import { articleImageSrc } from "@/lib/covers";

interface ArticleCardProps {
  article: Article;
  variant?: "default" | "featured";
  className?: string;
}

export function ArticleCard({ article, variant = "default", className }: ArticleCardProps) {
  const isFeatured = variant === "featured";

  return (
    <article
      className={cn(
        interactiveCardClasses,
        "flex h-full flex-col",
        isFeatured && "md:flex-row",
        className,
      )}
    >
      <Link
        href={`/blog/${article.slug}`}
        className={cn(
          "flex flex-1 flex-col rounded-xl p-5",
          isFeatured && "md:p-7",
        )}
      >
        <div className="relative mb-4 h-40 w-full overflow-hidden rounded-lg">
          <Image
            src={articleImageSrc(article)}
            alt={`تصویر مرتبط با مقالهٔ ${article.title}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">{article.category}</Badge>
          {isFeatured ? <Badge tone="primary">مقاله ویژه</Badge> : null}
        </div>
        <h3
          className={cn(
            "mt-3 font-bold text-foreground",
            isFeatured ? "text-lg leading-8 md:text-xl" : "text-base",
          )}
        >
          {article.title}
        </h3>
        <p
          className={cn(
            "mt-2 flex-1 leading-7 text-secondary-foreground",
            isFeatured ? "text-sm md:text-base" : "text-sm",
          )}
        >
          {article.excerpt}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-4 text-xs text-secondary-foreground">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-3.5 text-border-strong" aria-hidden="true" />
            انتشار: {formatPersianDate(article.publishedAt)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5 text-border-strong" aria-hidden="true" />
            {toPersianDigits(article.readingMinutes)} دقیقه مطالعه
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
            ادامه مطلب
            <ArrowLeft className="size-4" aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  );
}
