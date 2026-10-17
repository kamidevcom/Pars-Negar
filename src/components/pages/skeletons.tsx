import { cn } from "@/lib/utils";

function SkeletonBlock({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-muted-strong/60", className)} />;
}

interface CardGridSkeletonProps {
  count?: number;
  className?: string;
}

export function CardGridSkeleton({ count = 6, className }: CardGridSkeletonProps) {
  return (
    <div className={cn("grid gap-5 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="rounded-xl border border-border bg-white p-5 shadow-card"
        >
          <SkeletonBlock className="h-5 w-24" />
          <SkeletonBlock className="mt-4 h-5 w-3/4" />
          <SkeletonBlock className="mt-3 h-4 w-full" />
          <SkeletonBlock className="mt-2 h-4 w-5/6" />
          <SkeletonBlock className="mt-5 h-9 w-32" />
        </div>
      ))}
    </div>
  );
}

export function FilterBarSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <SkeletonBlock className="h-11 w-full max-w-md" />
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <SkeletonBlock key={index} className="h-9 w-28 rounded-full" />
        ))}
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="py-10">
      <SkeletonBlock className="h-8 w-2/3 max-w-lg" />
      <SkeletonBlock className="mt-4 h-5 w-full max-w-2xl" />
      <SkeletonBlock className="mt-2 h-5 w-full max-w-xl" />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <SkeletonBlock key={index} className="h-44" />
        ))}
      </div>
    </div>
  );
}
