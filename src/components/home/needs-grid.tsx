import Link from "next/link";
import { ArrowLeft, Route } from "lucide-react";
import { businessNeeds } from "@/data/needs";
import { toPersianDigits } from "@/lib/format";
import styles from "./home.module.css";

export function NeedsGrid() {
  return (
    <div className={styles.needsGrid}>
      {businessNeeds.map((need, index) => (
        <Link
          key={need.id}
          href={need.href}
          className={styles.needCard}
        >
          <span
            className={styles.needNumber}
            aria-hidden="true"
          >
            {toPersianDigits(index + 1)}
          </span>
          <span className="flex-1">
            <span className={styles.needProblem}>
              {need.problem}
            </span>
            <span className={styles.needSolution}>
              <Route className="size-3.5" aria-hidden="true" />
              نقطه شروع پیشنهادی: {need.solution}
              <ArrowLeft className="size-3.5" aria-hidden="true" />
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}
