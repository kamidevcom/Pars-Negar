import Link from "next/link";
import { ArrowLeft, MonitorSmartphone, Palette, Printer, Workflow, type LucideIcon } from "lucide-react";
import { businessNeeds, type BusinessNeed } from "@/data/needs";
import { toPersianDigits } from "@/lib/format";
import styles from "./home.module.css";

const categoryIcons: Record<BusinessNeed["categorySlug"], LucideIcon> = {
  "design-brand": Palette,
  print: Printer,
  "web-digital": MonitorSmartphone,
  "business-systems": Workflow,
};

export function NeedsGrid() {
  return (
    <div className={styles.needsGrid}>
      {businessNeeds.map((need, index) => {
        const Icon = categoryIcons[need.categorySlug];
        return (
          <Link key={need.id} href={need.href} className={styles.needCard}>
            <span className={styles.needCardTop}>
              <span className={styles.needIcon}><Icon size={20} aria-hidden="true" /></span>
              <span className={styles.needNumber}>مسیر {toPersianDigits(index + 1)}</span>
            </span>
            <span className={styles.needProblem}>{need.problem}</span>
            <span className={styles.needSolution}>
              <span className={styles.needSolutionCopy}>
                <span>نقطهٔ شروع پیشنهادی</span>
                <strong>{need.solution}</strong>
              </span>
              <span className={styles.needArrow}><ArrowLeft size={17} aria-hidden="true" /></span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
