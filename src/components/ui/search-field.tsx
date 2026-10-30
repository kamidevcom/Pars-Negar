"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Loader2, Search, X } from "lucide-react";
import { buildFilterHref } from "@/lib/search-params";
import { cn } from "@/lib/utils";

interface SearchFieldProps {
  basePath: string;
  paramKey?: string;
  defaultValue?: string;
  placeholder?: string;
  label?: string;
  preserve?: Record<string, string | undefined>;
  size?: "md" | "lg";
  autoFocus?: boolean;
  className?: string;
}

export function SearchField({
  basePath,
  paramKey = "q",
  defaultValue = "",
  placeholder = "جست‌وجو…",
  label = "جست‌وجو",
  preserve = {},
  size = "md",
  autoFocus = false,
  className,
}: SearchFieldProps) {
  const router = useRouter();
  const live = basePath === "/services";
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  useEffect(() => {
    if (document.activeElement !== input.current) setValue(defaultValue);
  }, [defaultValue]);
  const [value, setValue] = useState(defaultValue);
  const [isPending, startTransition] = useTransition();

  function navigate(nextValue: string) {
    if (timer.current) clearTimeout(timer.current);
    const href = buildFilterHref(basePath, preserve, {
      [paramKey]: nextValue.trim() || undefined,
    });
    startTransition(() => {
      if (live) router.replace(href, { scroll: false });
      else router.push(href, { scroll: false });
    });
  }

  return (
    <form
      role="search"
      className={cn("relative w-full", basePath === "/services" ? "services-search" : size === "lg" ? "max-w-2xl" : "max-w-md", className)}
      onSubmit={(event) => {
        event.preventDefault();
        navigate(value);
      }}
    >
      <label htmlFor={`${basePath}-search`} className="sr-only">
        {label}
      </label>
      <Search
        className={cn(
          "pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-secondary-foreground",
          size === "lg" ? "size-5" : "size-4",
        )}
        aria-hidden="true"
      />
      <input
        id={`${basePath}-search`}
        ref={input}
        type="search"
        name={paramKey}
        value={value}
        autoFocus={autoFocus}
        onChange={(event) => {
          const next = event.target.value;
          setValue(next);
          if (live) {
            if (timer.current) clearTimeout(timer.current);
            if (!(event.nativeEvent as InputEvent).isComposing) timer.current = setTimeout(() => navigate(next), 350);
          }
        }}
        onCompositionEnd={(event) => {
          if (live) {
            const next = event.currentTarget.value;
            if (timer.current) clearTimeout(timer.current);
            timer.current = setTimeout(() => navigate(next), 350);
          }
        }}
        placeholder={placeholder}
        className={cn(
          "w-full rounded-lg border border-border-strong bg-white pe-11 ps-11 text-foreground placeholder:text-secondary-foreground/70",
          "focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30",
          size === "lg" ? "h-13 text-base" : "h-11 text-sm",
        )}
      />
      <div className="absolute top-1/2 left-2 flex -translate-y-1/2 items-center gap-1">
        {value ? (
           <button
             type="button"
             aria-label="پاک کردن جست‌وجو"
             className="flex size-8 items-center justify-center rounded-md text-secondary-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
             onClick={() => {
              setValue("");
              navigate("");
            }}
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        ) : null}
        {live ? (isPending ? <Loader2 className="size-4 animate-spin text-blue-600" aria-label="در حال جست‌وجو" /> : null) : (
           <button
             type="submit"
             aria-label="اجرای جست‌وجو"
             className={cn(
               "service-filter-search flex items-center justify-center rounded-md bg-primary text-white transition-colors hover:bg-primary-hover",
               "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer",
               size === "lg" ? "size-9" : "size-8",
             )}
          disabled={isPending}
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Search className="size-4" aria-hidden="true" />
          )}
          {basePath === "/services" ? <span className="hidden sm:inline">جست‌وجو</span> : null}
        </button>
        )}
      </div>
    </form>
  );
}
