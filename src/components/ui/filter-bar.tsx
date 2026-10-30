import Link from "next/link";
import { SearchField } from "@/components/ui/search-field";
import { cn } from "@/lib/utils";

export interface FilterChip {
  label: string;
  href: string;
  active: boolean;
}

interface FilterBarProps {
  chips?: FilterChip[];
  chipsLabel?: string;
  search?: {
    basePath: string;
    defaultValue?: string;
    placeholder?: string;
    preserve?: Record<string, string | undefined>;
    paramKey?: string;
    label?: string;
  };
  resultSummary?: string;
  className?: string;
  inline?: boolean;
}

export function FilterBar({
  chips,
  chipsLabel = "فیلتر موضوعی",
  search,
  resultSummary,
  className,
  inline = false,
}: FilterBarProps) {
  return (
    <div className={cn(inline ? "grid items-center gap-4 xl:grid-cols-[minmax(260px,.8fr)_minmax(0,1.5fr)]" : "flex flex-col gap-4", className)}>
      {search ? (
        <SearchField
          key={search.basePath === "/services" ? search.basePath : `${search.basePath}:${search.defaultValue ?? ""}`}
          basePath={search.basePath}
          defaultValue={search.defaultValue}
          placeholder={search.placeholder}
          preserve={search.preserve}
          paramKey={search.paramKey}
          label={search.label}
        />
      ) : null}

      {chips && chips.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {chipsLabel ? <span className="me-1 text-xs font-semibold text-secondary-foreground">
            {chipsLabel}:
          </span> : null}
          {chips.map((chip) => (
            <Link
              key={chip.href}
              href={chip.href}
              aria-current={chip.active ? "true" : undefined}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                chip.active
                  ? "service-filter-active border-primary bg-primary text-white"
                  : "border-border-strong bg-white text-secondary-foreground hover:border-primary hover:text-primary",
              )}
            >
              {chip.label}
            </Link>
          ))}
        </div>
      ) : null}

      {resultSummary ? (
        <p aria-live="polite" className="text-sm text-secondary-foreground">
          {resultSummary}
        </p>
      ) : null}
    </div>
  );
}
