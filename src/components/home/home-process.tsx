import type { ProcessStep } from "@/lib/types";
import { toPersianDigits } from "@/lib/format";
import styles from "./home.module.css";

export function HomeProcess({ steps }: { steps: ProcessStep[] }) {
  return (
    <ol className={styles.processList}>
      {steps.map((step) => (
        <li key={step.id}>
          <span className={styles.processNumber} aria-hidden="true">
            {toPersianDigits(step.id).padStart(2, "۰")}
          </span>
          <div>
            <h3>
              <span className="sr-only">مرحله {toPersianDigits(step.id)}: </span>
              {step.title}
            </h3>
            <p>{step.summary}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
