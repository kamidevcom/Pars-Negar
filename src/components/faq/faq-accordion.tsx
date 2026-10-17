import { Plus } from "lucide-react";
import type { FAQItem } from "@/lib/types";
import { cn } from "@/lib/utils";

interface FAQAccordionProps {
  items: FAQItem[];
  className?: string;
}

export function FAQAccordion({ items, className }: FAQAccordionProps) {
  return (
    <div className={cn("divide-y divide-border rounded-xl border border-border bg-white shadow-card", className)}>
      {items.map((item) => (
        <details key={item.id} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-semibold text-foreground transition-colors hover:text-primary [&::-webkit-details-marker]:hidden">
            <span>{item.question}</span>
            <span
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-secondary-foreground transition-transform group-open:rotate-45 group-open:bg-primary-soft group-open:text-primary"
              aria-hidden="true"
            >
              <Plus className="size-4" />
            </span>
          </summary>
          <div className="px-5 pb-5">
            <p className="text-sm leading-8 text-secondary-foreground">{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
