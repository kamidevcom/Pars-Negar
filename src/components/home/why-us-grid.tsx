import {
  Handshake,
  Scale,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wrench,
} from "lucide-react";
import { brandValues } from "@/data/site-config";

const valueIcons = [Sparkles, Wrench, Scale, Handshake, ShieldCheck, TrendingUp];

export function WhyUsGrid() {
  const [simplicity, practicality, transparency, coordination, quality, scalability] =
    brandValues.map((value, index) => ({ ...value, Icon: valueIcons[index] }));

  const values = [
    simplicity,
    practicality,
    transparency,
    coordination,
    quality,
    scalability,
  ];

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {values.map((value) => {
        const Icon = value.Icon;
        return (
          <div
            key={value.title}
            className="rounded-xl border border-border bg-white p-5 shadow-card"
          >
            <span className="flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <h3 className="mt-3.5 text-base font-bold text-foreground">
              {value.title}
            </h3>
            <p className="mt-1.5 text-sm leading-7 text-secondary-foreground">
              {value.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
