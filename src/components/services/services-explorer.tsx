"use client";

import Image from "next/image";
import { useCallback, useMemo, useState } from "react";
import { ServiceGrid } from "@/components/services/service-grid";
import { EmptyState } from "@/components/ui/empty-state";
import type { Service, ServiceCategory } from "@/lib/types";

export interface QuickServiceFocus {
  id: string;
  title: string;
  hint?: string;
  image: string;
  slugs: string[];
}

interface ServicesExplorerProps {
  services: Service[];
  categories: ServiceCategory[];
  quickServices: QuickServiceFocus[];
  initialFocusId?: string;
  initialCategorySlug?: string;
}

function syncFiltersInUrl(focusId: string | null, categorySlug: string | null) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (focusId) url.searchParams.set("focus", focusId);
  else url.searchParams.delete("focus");
  if (categorySlug) url.searchParams.set("category", categorySlug);
  else url.searchParams.delete("category");
  url.searchParams.delete("q");
  window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}`);
}

export function ServicesExplorer({
  services,
  categories,
  quickServices,
  initialFocusId,
  initialCategorySlug,
}: ServicesExplorerProps) {
  const [activeFocusId, setActiveFocusId] = useState<string | null>(() => {
    if (!initialFocusId) return null;
    return quickServices.some((item) => item.id === initialFocusId) ? initialFocusId : null;
  });

  const [activeCategorySlug, setActiveCategorySlug] = useState<string | null>(() => {
    if (!initialCategorySlug) return null;
    return categories.some((category) => category.slug === initialCategorySlug)
      ? initialCategorySlug
      : null;
  });

  const activeFocus = useMemo(
    () => quickServices.find((item) => item.id === activeFocusId) ?? null,
    [activeFocusId, quickServices],
  );

  const categoryTitles = useMemo(
    () => Object.fromEntries(categories.map((category) => [category.slug, category.title])),
    [categories],
  );

  const filtered = useMemo(() => {
    return services.filter((service) => {
      const matchesCategory = activeCategorySlug
        ? service.categorySlug === activeCategorySlug
        : true;
      const matchesFocus = activeFocus ? activeFocus.slugs.includes(service.slug) : true;
      return matchesCategory && matchesFocus;
    });
  }, [activeCategorySlug, activeFocus, services]);

  const selectFocus = useCallback((focusId: string | null) => {
    setActiveFocusId(focusId);
    setActiveCategorySlug(null);
    syncFiltersInUrl(focusId, null);
  }, []);

  const clearFilters = useCallback(() => {
    setActiveFocusId(null);
    setActiveCategorySlug(null);
    syncFiltersInUrl(null, null);
  }, []);

  return (
    <div className="flex flex-col gap-8">
      <div className="overflow-hidden rounded-[1.35rem] border border-blue-100 bg-gradient-to-b from-white to-slate-50 p-4 sm:p-6">
        <h2 className="text-lg font-extrabold text-primary sm:text-xl">دنبال چه خدمتی هستید؟</h2>
        <p className="mt-1 text-sm font-medium text-secondary-foreground">
          از میان مسیرهای اصلی یکی را انتخاب کنید.
        </p>
        <nav aria-label="دسترسی سریع به خدمات اصلی" className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3 xl:grid-cols-6">
          {quickServices.map((item) => {
            const selected = activeFocus?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => selectFocus(selected ? null : item.id)}
                className={`group flex min-h-[7.5rem] flex-col items-center justify-start gap-2.5 rounded-[1.05rem] border px-2 py-3 text-center transition-[background,border-color,box-shadow,transform] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:min-h-28 sm:gap-3 sm:px-3 sm:py-4 ${selected ? "border-blue-300 bg-blue-50 shadow-[0_10px_24px_-18px_rgba(30,58,138,0.55)]" : "border-slate-200/80 bg-white hover:border-blue-200 hover:bg-blue-50/70 hover:shadow-[0_12px_24px_-20px_rgba(30,58,138,0.45)]"}`}
              >
                <span className="relative h-14 w-full max-w-[5.5rem] sm:h-28 sm:max-w-[9rem]">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="(max-width: 639px) 88px, 144px"
                    className="object-contain transition-transform duration-200 group-hover:scale-[1.04]"
                  />
                </span>
                <span className="text-[0.78rem] font-black leading-6 text-primary sm:text-sm">
                  {item.title}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {filtered.length > 0 ? (
        <ServiceGrid services={filtered} categoryTitles={categoryTitles} />
      ) : (
        <div className="flex flex-col items-center gap-4">
          <EmptyState
            title="خدمتی با این مشخصات پیدا نشد"
            description="مسیر دیگری را انتخاب کنید یا همه خدمات را ببینید. اگر نیاز شما خاص است، از فرم مشاوره استفاده کنید."
            action={{ label: "درخواست مشاوره", href: "/consultation" }}
          />
          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-semibold text-accent underline-offset-4 hover:underline"
          >
            نمایش همه خدمات
          </button>
        </div>
      )}
    </div>
  );
}
