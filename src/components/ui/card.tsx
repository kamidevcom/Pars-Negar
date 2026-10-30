import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const cardClasses =
  "rounded-2xl border border-border/80 bg-white shadow-card";

export const interactiveCardClasses = cn(
  cardClasses,
  "transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-card-hover",
);

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  return <div className={cn(cardClasses, className)}>{children}</div>;
}
