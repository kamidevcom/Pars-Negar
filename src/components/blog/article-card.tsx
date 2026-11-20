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

function stripInlineMarkdown(text: string): string {
  return text.replace(/\*\*(.*?)\*\*/g, "$1");
}

function getFeaturedPreview(article: Article) {
  const lead = article.lead?.[0] ? stripInlineMarkdown(article.lead[0]) : null;

  const helpSection = article.body.find(
    (section) =>
      (section.list?.length ?? 0) >= 3 &&
      (section.listStyle === "checks" || section.listStyle === "highlights"),
  );
  const limitSection = article.body.find(
    (section) =>
      section !== helpSection &&
      (section.list?.length ?? 0) >= 3 &&
      (section.heading?.includes("محدودیت") || section.listStyle === "default"),
  );

  const helpItems = (helpSection?.list ?? []).slice(0, 4).map(stripInlineMarkdown);
  const limitItems = (limitSection?.list ?? []).slice(0, 3).map(stripInlineMarkdown);

  const fallbackItems =
    helpItems.length === 0
      ? article.body
          .flatMap((section) => section.list ?? [])
          .slice(0, 5)
          .map(stripInlineMarkdown)
      : [];

  return {
    lead,
    groups: [
      helpItems.length > 0
        ? {
            heading: helpSection?.heading?.replace(/؟$/, "") ?? "نکات مهم",
            items: helpItems,
          }
        : null,
      limitItems.length > 0
        ? {
            heading: limitSection?.heading?.replace(/؟$/, "") ?? "نکات تکمیلی",
            items: limitItems,
          }
        : null,
      fallbackItems.length > 0
        ? {
            heading: "نکات مهم",
            items: fallbackItems,
          }
        : null,
    ].filter(Boolean) as { heading: string; items: string[] }[],
  };
}

export function ArticleCard({ article, variant = "default", className }: ArticleCardProps) {
  const isFeatured = variant === "featured";
  const preview = isFeatured ? getFeaturedPreview(article) : null;
  const hasPreview =
    Boolean(preview?.lead) || (preview?.groups.length ?? 0) > 0;

  return (
    <article
      className={cn(
        interactiveCardClasses,
        "flex h-full flex-col",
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
        <div
          className={cn(
            "relative mb-4 w-full overflow-hidden rounded-lg aspect-[16/9]",
            isFeatured && "md:mb-5",
          )}
        >
          <Image
            src={articleImageSrc(article)}
            alt={`تصویر مرتبط با مقالهٔ ${article.title}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 40vw"
            className="object-cover object-center"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">{article.category}</Badge>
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
            "mt-2 leading-7 text-secondary-foreground",
            isFeatured ? "text-sm md:text-base" : "flex-1 text-sm",
          )}
        >
          {article.excerpt}
        </p>
        {hasPreview && preview ? (
          <div className="article-card-preview mt-4 flex flex-1 flex-col justify-center gap-4 border-y border-border/80 py-4">
            {preview.lead ? (
              <p className="text-sm leading-7 text-secondary-foreground md:text-[15px] md:leading-8">
                {preview.lead}
              </p>
            ) : null}
            {preview.groups.map((group) => (
              <div key={group.heading}>
                <p className="mb-2 text-xs font-bold text-primary">{group.heading}</p>
                <ul className="flex flex-col gap-2 text-sm leading-7 text-secondary-foreground">
                  {group.items.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <span
                        className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : null}
        <div
          className={cn(
            "mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-4 text-xs text-secondary-foreground",
            hasPreview && "border-t-0 pt-0",
          )}
        >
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
