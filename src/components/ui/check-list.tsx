import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface CheckListProps {
  items: string[];
  tone?: "default" | "success" | "warning";
  size?: "sm" | "md";
  className?: string;
}

const toneClasses = {
  default: "text-accent",
  success: "text-success",
  warning: "text-warning",
};

export function CheckList({
  items,
  tone = "default",
  size = "md",
  className,
}: CheckListProps) {
  return (
    <ul className={cn("flex flex-col gap-2.5", className)}>
      {items.map((item) => (
        <li
          key={item}
          className={cn(
            "flex items-start gap-2.5 leading-7 text-secondary-foreground",
            size === "sm" ? "text-sm" : "text-sm sm:text-base",
          )}
        >
          <Check
            className={cn("mt-1.5 size-4 shrink-0", toneClasses[tone])}
            aria-hidden="true"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
