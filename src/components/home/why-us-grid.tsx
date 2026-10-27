import {
  Handshake,
  Scale,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wrench,
} from "lucide-react";
import { brandValues } from "@/data/site-config";
import styles from "./home.module.css";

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
    <div className={styles.whyGrid}>
      {values.map((value) => {
        const Icon = value.Icon;
        return (
          <div
            key={value.title}
            className={styles.whyItem}
          >
            <span className={styles.whyIcon}>
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <h3>
              {value.title}
            </h3>
            <p>
              {value.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
