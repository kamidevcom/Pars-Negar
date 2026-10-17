import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: {
    label: string;
    href: string;
  };
  align?: "start" | "center";
  className?: string;
  as?: "h2" | "h3";
  children?: ReactNode;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "start",
  className,
  as: Heading = "h2",
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "items-center text-center" : "items-start",
        action && "sm:flex-row sm:items-end sm:justify-between sm:gap-8",
        className,
      )}
    >
      <div
        className={cn(
          "max-w-2xl",
          align === "center" && "mx-auto",
        )}
      >
        {eyebrow ? (
          <p className="mb-2 text-sm font-semibold text-accent">{eyebrow}</p>
        ) : null}
        <Heading className="text-2xl font-bold leading-snug text-foreground md:text-3xl">
          {title}
        </Heading>
        {description ? (
          <p className="mt-3 text-base leading-8 text-secondary-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="shrink-0 text-sm font-semibold text-accent underline-offset-4 hover:text-primary hover:underline"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
