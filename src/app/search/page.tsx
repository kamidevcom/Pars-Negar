import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { PageHero } from "@/components/pages/page-hero";
import { CardGridSkeleton } from "@/components/pages/skeletons";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchField } from "@/components/ui/search-field";
import { getCategories, searchContent, searchResultTypeLabels } from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { readStringParam } from "@/lib/search-params";
import { toPersianDigits } from "@/lib/format";
import type { SearchResult } from "@/lib/types";

export const metadata = createPageMetadata({
  title: "جست‌وجو",
  description:
    "جست‌وجو در خدمات، بسته‌ها، حوزه‌های فعالیت، نمونه‌کارها، مقالات و پرسش‌های متداول پارس نگار.",
  path: "/search",
  robots: { index: false, follow: true },
});

const suggestedLinks = [
  { label: "همه خدمات", href: "/services" },
  { label: "بسته‌های خدمت", href: "/packages" },
  { label: "حوزه‌های فعالیت", href: "/industries" },
  { label: "نمونه‌کارها", href: "/portfolio" },
  { label: "پرسش‌های متداول", href: "/faq" },
];

export default function SearchPage(props: PageProps<"/search">) {
  return (
    <>
      <PageHero
        eyebrow="جست‌وجو"
        title="چه چیزی را پیدا می‌کنید؟"
        description="عبارت مورد نظر را بنویسید؛ در میان خدمات، بسته‌ها، حوزه‌ها، پروژه‌ها، مقالات و پرسش‌ها جست‌وجو می‌شود."
      />
      <section className="py-10 md:py-14">
        <Container className="max-w-4xl">
          <Suspense fallback={<CardGridSkeleton count={3} />}>
            <SearchExplorer searchParams={props.searchParams} />
          </Suspense>
        </Container>
      </section>
    </>
  );
}

async function SearchExplorer({
  searchParams,
}: Pick<PageProps<"/search">, "searchParams">) {
  const params = await searchParams;
  const query = (readStringParam(params.q) ?? "").trim();

  const categories = await getCategories();
  const results = query ? await searchContent(query) : [];

  const grouped = groupResults(results);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <SearchField
          basePath="/search"
          defaultValue={query}
          size="lg"
          autoFocus
          placeholder="مثلاً: لوگو، اپلیکیشن سفارش، طراحی سایت…"
        />
        {query ? (
          <p aria-live="polite" className="text-sm text-secondary-foreground">
            {results.length > 0
              ? `${toPersianDigits(results.length)} نتیجه برای «${query}» پیدا شد.`
              : `نتیجه‌ای برای «${query}» پیدا نشد.`}
          </p>
        ) : null}
      </div>

      {!query ? (
        <div className="rounded-xl border border-border bg-white p-6 shadow-card">
          <h2 className="text-base font-bold text-foreground">
            از کجا شروع کنیم؟
          </h2>
          <p className="mt-2 text-sm leading-7 text-secondary-foreground">
            اگر عبارت دقیقی در ذهن ندارید، می‌توانید از این بخش‌ها شروع کنید:
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {suggestedLinks.map((link) => (
              <ButtonLink key={link.href} href={link.href} variant="secondary" size="sm">
                {link.label}
              </ButtonLink>
            ))}
          </div>
          <div className="mt-6">
            <p className="text-xs font-semibold text-secondary-foreground">
              یا یکی از حوزه‌ها را انتخاب کنید:
            </p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  className="rounded-full border border-border-strong bg-white px-3.5 py-1.5 text-sm text-secondary-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  {category.title}
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : results.length === 0 ? (
        <EmptyState
          title="چیزی پیدا نشد"
          description="املای عبارت را بررسی کنید یا از کلمه کوتاه‌تری استفاده کنید. اگر نیاز شما خاص است، از فرم مشاوره استفاده کنید."
          action={{ label: "درخواست مشاوره", href: "/consultation" }}
          secondaryAction={{ label: "مشاهده همه خدمات", href: "/services" }}
        />
      ) : (
        <div className="flex flex-col gap-8">
          {grouped.map((group) => (
            <div key={group.type}>
              <h2 className="text-base font-bold text-foreground">
                {searchResultTypeLabels[group.type]}
                <span className="ms-2 text-xs font-normal text-secondary-foreground">
                  ({toPersianDigits(group.items.length)} نتیجه)
                </span>
              </h2>
              <ul className="mt-3 divide-y divide-border rounded-xl border border-border bg-white shadow-card">
                {group.items.map((result) => (
                  <li key={`${result.type}-${result.id}`}>
                    <Link
                      href={result.href}
                      className="group flex items-start justify-between gap-4 px-5 py-4 transition-colors hover:bg-muted/40"
                    >
                      <span className="flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-foreground">
                            {result.title}
                          </span>
                          {result.context ? (
                            <Badge>{result.context}</Badge>
                          ) : null}
                        </span>
                        <span className="mt-1 line-clamp-2 block text-sm leading-7 text-secondary-foreground">
                          {result.description}
                        </span>
                      </span>
                      <ArrowLeft
                        className="mt-1 size-4 shrink-0 text-border-strong transition-transform group-hover:-translate-x-0.5 group-hover:text-primary"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function groupResults(results: SearchResult[]) {
  const order: SearchResult["type"][] = [
    "service",
    "package",
    "industry",
    "portfolio",
    "business",
    "article",
    "faq",
  ];
  return order
    .map((type) => ({
      type,
      items: results.filter((result) => result.type === type),
    }))
    .filter((group) => group.items.length > 0);
}
