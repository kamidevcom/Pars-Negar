import Image from "next/image";
import { siteConfig } from "@/data/site-config";
import { cn } from "@/lib/utils";

export function BrandMark({ inverse = false, className }: { inverse?: boolean; className?: string }) {
  return (
    <Image
      src={inverse ? "/brand/pars-negar-mark-white.svg" : "/brand/pars-negar-mark.svg"}
      width={40}
      height={44}
      alt=""
      aria-hidden="true"
      unoptimized
      loading="eager"
      className={cn("shrink-0 object-contain", className ?? "h-11 w-10")}
    />
  );
}

export function BrandLogo({ inverse = false, compact = false }: { inverse?: boolean; compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <BrandMark inverse={inverse} />
      <span className="flex flex-col gap-1 leading-tight">
        <span className={cn("text-lg font-extrabold", inverse ? "text-white" : "text-primary")}>
          {siteConfig.name}
        </span>
        <span className={cn("text-[11px]", inverse ? "text-white/70" : "text-secondary-foreground", compact && "hidden sm:block")}>
          {siteConfig.tagline}
        </span>
      </span>
    </span>
  );
}
