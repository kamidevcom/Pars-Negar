import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: "default" | "narrow" | "wide" | "fluid";
}

const sizeClasses = {
  default: "max-w-6xl px-4 sm:px-6 lg:px-8",
  narrow: "max-w-3xl px-4 sm:px-6 lg:px-8",
  wide: "max-w-7xl px-4 sm:px-6 lg:px-8",
  /** Near full-bleed for dense product surfaces like BIN. */
  fluid: "max-w-[1760px] px-3 sm:px-4 lg:px-5 xl:px-6",
};

export function Container({
  size = "default",
  className,
  ...props
}: ContainerProps) {
  return (
    <div className={cn("mx-auto w-full", sizeClasses[size], className)} {...props} />
  );
}
