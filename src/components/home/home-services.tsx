import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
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
    <ul className={styles.categoryGrid}>
      {items.map(({ category, count }) => (
        <li key={category.id}>
          <Link href={`/categories/${category.slug}`} className={styles.categoryCard}>
            <span className={styles.categoryVisual}>
              {categoryImages[category.slug] ? (
                <Image
                  src={categoryImages[category.slug]}
                  alt=""
                  fill
                  sizes="(max-width: 639px) 45vw, (max-width: 1023px) 45vw, 280px"
                  className={styles.categoryImage}
                />
              ) : null}
            </span>
            <span className={styles.categoryTitle}>{category.title}</span>
            <span className={styles.categoryFooter}>
              <span className={styles.categoryCount}>{toPersianDigits(count)} خدمت</span>
              <span className={styles.categoryArrow} aria-hidden="true"><ArrowLeft size={16} /></span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
