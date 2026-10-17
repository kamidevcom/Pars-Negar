import type { ProcessStep } from "@/lib/types";
import { toPersianDigits } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ProcessTimelineProps {
  steps: ProcessStep[];
  variant?: "compact" | "detailed";
  className?: string;
}

export function ProcessTimeline({
  steps,
  variant = "compact",
  className,
}: ProcessTimelineProps) {
  return (
    <ol className={cn("relative flex flex-col", className)}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        return (
          <li key={step.id} className="relative flex gap-4 pb-8 last:pb-0 sm:gap-6">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold",
                  "border-primary bg-primary text-white",
                )}
                aria-hidden="true"
              >
                {toPersianDigits(step.id)}
              </span>
              {!isLast ? (
                <span className="mt-2 w-px flex-1 bg-border" aria-hidden="true" />
              ) : null}
            </div>
            <div className={cn("pt-1", variant === "compact" ? "pb-2" : "pb-4")}>
              <h3 className="text-base font-bold text-foreground sm:text-lg">
                <span className="sr-only">مرحله {toPersianDigits(step.id)}: </span>
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm leading-7 text-secondary-foreground">
                {step.summary}
              </p>
              {variant === "detailed" ? (
                <div className="mt-4 rounded-lg border border-border bg-white p-4 shadow-card">
                  <ul className="flex flex-col gap-2.5">
                    {step.details.map((detail) => (
                      <li
                        key={detail}
                        className="flex items-start gap-2 text-sm leading-7 text-secondary-foreground"
                      >
                        <span
                          className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent"
                          aria-hidden="true"
                        />
                        {detail}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 border-t border-border pt-3 text-xs leading-6 text-secondary-foreground">
                    <span className="font-semibold text-foreground">نقش شما در این مرحله: </span>
                    {step.customerRole}
                  </p>
                </div>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
