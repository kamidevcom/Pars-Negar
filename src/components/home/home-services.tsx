import Link from "next/link";
import Image from "next/image";
import { ArrowUpLeft } from "lucide-react";
import type { ServiceCategory } from "@/lib/types";
import { toPersianDigits } from "@/lib/format";
import styles from "./home.module.css";

const categoryImages: Record<string, string> = {
  "design-brand": "/images/home/services/brand-design.webp",
  print: "/images/home/services/print.webp",
  "web-digital": "/images/home/services/web-digital.webp",
  "business-systems": "/images/home/services/business-systems.webp",
};

export function HomeServices({ items }: { items: { category: ServiceCategory; count: number }[] }) {
  return (
    <div className={styles.servicesGrid}>
      {items.map(({ category, count }, index) => {
        return (
          <article key={category.id} className={styles.serviceCard}>
            <Link href={`/categories/${category.slug}`}>
              <div className={styles.serviceVisual}>
                {categoryImages[category.slug] && (
                  <Image
                    src={categoryImages[category.slug]}
                    alt=""
                    fill
                    sizes="(max-width: 639px) 50vw, (max-width: 1023px) 50vw, 25vw"
                    className={styles.serviceImage}
                  />
                )}
                <span className={styles.serviceNumber}>
                  {toPersianDigits(index + 1).padStart(2, "۰")}
                </span>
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
