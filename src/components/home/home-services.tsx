import Link from "next/link";
import { ArrowUpLeft, Globe, Palette, Printer, Workflow } from "lucide-react";
import type { ServiceCategory } from "@/lib/types";
import { toPersianDigits } from "@/lib/format";
import styles from "./home.module.css";

const icons = { palette: Palette, printer: Printer, globe: Globe, workflow: Workflow };

export function HomeServices({ items }: { items: { category: ServiceCategory; count: number }[] }) {
  return (
    <div className={styles.servicesGrid}>
      {items.map(({ category, count }, index) => {
        const Icon = icons[category.icon];
        return (
          <article key={category.id} className={styles.serviceCard}>
            <Link href={`/categories/${category.slug}`}>
              <div className={styles.serviceVisual} aria-hidden="true">
                <span className={styles.serviceNumber}>
                  {toPersianDigits(index + 1).padStart(2, "۰")}
                </span>
                <span className={styles.serviceSymbol}><Icon strokeWidth={1.35} /></span>
                <span className={styles.serviceFold} />
              </div>
              <div className={styles.serviceBody}>
                <h3>{category.title}</h3>
                <p>{category.summary}</p>
                <span className={styles.serviceLink}>
                  {toPersianDigits(count)} خدمت در این دسته
                  <ArrowUpLeft size={19} aria-hidden="true" />
                </span>
              </div>
            </Link>
          </article>
        );
      })}
    </div>
  );
}
