import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const cardClasses =
  "rounded-xl border border-border bg-white shadow-card";

export const interactiveCardClasses = cn(
  cardClasses,
  "transition-shadow hover:shadow-card-hover",
);

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  return <div className={cn(cardClasses, className)}>{children}</div>;
}
