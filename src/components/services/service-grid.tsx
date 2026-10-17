import { ServiceCard } from "@/components/services/service-card";
import type { Service } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ServiceGridProps {
  services: Service[];
  categoryTitles?: Record<string, string>;
  className?: string;
  columns?: 2 | 3;
}

export function ServiceGrid({
  services,
  categoryTitles,
  className,
  columns = 3,
}: ServiceGridProps) {
  return (
    <div
      className={cn(
        "grid gap-5 sm:grid-cols-2",
        columns === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2",
        className,
      )}
    >
      {services.map((service) => (
        <ServiceCard
          key={service.id}
          service={service}
          categoryTitle={categoryTitles?.[service.categorySlug]}
        />
      ))}
    </div>
  );
}
