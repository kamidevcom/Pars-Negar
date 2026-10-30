import { ArrowLeft } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

interface CTASectionProps {
  title: string;
  description: string;
  primaryAction: {
    label: string;
    href: string;
  };
  secondaryAction?: {
    label: string;
    href: string;
  };
  note?: string;
  className?: string;
}

export function CTASection({
  title,
  description,
  primaryAction,
  secondaryAction,
  note,
  className,
}: CTASectionProps) {
  return (
    <section className={cn("py-10 md:py-14", className)}>
      <Container>
        <div className="overflow-hidden rounded-2xl bg-primary px-6 py-10 text-white sm:px-10 md:py-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between md:gap-10">
            <div className="max-w-2xl">
              <h2 className="text-xl font-bold leading-snug md:text-2xl">{title}</h2>
              <p className="mt-3 text-sm leading-7 text-white/80 md:text-base">
                {description}
              </p>
              {note ? (
                <p className="mt-3 text-xs text-white/60">{note}</p>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-3 md:shrink-0">
               <ButtonLink
                 href={primaryAction.href}
                 variant="inverse"
                 className="shadow-xs"
               >
                 {primaryAction.label}
                 <ArrowLeft className="size-4.5" aria-hidden="true" />
               </ButtonLink>
              {secondaryAction ? (
                <ButtonLink
                  href={secondaryAction.href}
                  variant="ghost"
                  className="!text-white hover:bg-white/10"
                >
                  {secondaryAction.label}
                </ButtonLink>
              ) : null}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
