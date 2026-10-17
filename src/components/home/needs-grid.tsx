import Link from "next/link";
import { ArrowLeft, Route } from "lucide-react";
import { businessNeeds } from "@/data/needs";
import { toPersianDigits } from "@/lib/format";

export function NeedsGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {businessNeeds.map((need, index) => (
        <Link
          key={need.id}
          href={need.href}
          className="group flex items-start gap-4 rounded-xl border border-border bg-white p-5 shadow-card transition-shadow hover:shadow-card-hover"
        >
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-bold text-secondary-foreground"
            aria-hidden="true"
          >
            {toPersianDigits(index + 1)}
          </span>
          <span className="flex-1">
            <span className="block text-sm font-medium leading-7 text-foreground">
              {need.problem}
            </span>
            <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
              <Route className="size-3.5" aria-hidden="true" />
              نقطه شروع پیشنهادی: {need.solution}
              <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}
