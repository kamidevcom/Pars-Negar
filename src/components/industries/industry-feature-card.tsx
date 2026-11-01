import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, Gift } from "lucide-react";
import { CAMPAIGN_CAPACITY, SALON_INDUSTRY } from "@/components/beauty-salon/salon-content";
import { formatPersianNumber, toPersianDigits } from "@/lib/format";
import type { Industry } from "@/lib/types";
import { industryIcons } from "./industry-card";
import styles from "./industries.module.css";

const industryImages: Record<string, string> = {
  "real-estate": "/images/portfolio/real-estate-identity.webp",
  "beauty-salons": "/images/portfolio/beauty-salon-identity.webp",
};

interface IndustryFeatureCardProps {
  industry: Industry;
  index: number;
  serviceTitles: string[];
}

export function IndustryFeatureCard({ industry, index, serviceTitles }: IndustryFeatureCardProps) {
  const Icon = industryIcons[industry.icon];
  const hasCampaign = industry.slug === SALON_INDUSTRY;

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <Image
          src={industryImages[industry.slug] ?? "/images/covers/pages/industries-final.webp"}
          alt=""
          fill
          sizes="(max-width: 767px) 100vw, 50vw"
          className={styles.mediaImage}
        />
        <span className={styles.mediaIcon}><Icon size={22} aria-hidden="true" /></span>
        <span className={styles.mediaNumber}>حوزهٔ {toPersianDigits(index + 1).padStart(2, "۰")}</span>
        {hasCampaign ? (
          <span className={styles.campaign}>
            <Gift size={14} aria-hidden="true" />
            کاتالوگ و هویت بصری رایگان برای {formatPersianNumber(CAMPAIGN_CAPACITY)} سالن
          </span>
        ) : null}
      </div>

      <div className={styles.body}>
        <h3>
          <Link href={`/industries/${industry.slug}`} className={styles.stretched}>{industry.title}</Link>
        </h3>
        <p className={styles.summary}>{industry.summary}</p>

        <div className={styles.block}>
          <span className={styles.blockLabel}>چالش‌های رایج</span>
          <ul className={styles.challenges}>
            {industry.challenges.map((challenge) => <li key={challenge}>{challenge}</li>)}
          </ul>
        </div>

        {serviceTitles.length ? (
          <div className={styles.block}>
            <span className={styles.blockLabel}>راهکارهای پیشنهادی</span>
            <ul className={styles.chips}>
              {serviceTitles.map((title) => <li key={title}><Check size={13} aria-hidden="true" /> {title}</li>)}
            </ul>
          </div>
        ) : null}

        <span className={styles.footer} aria-hidden="true">
          <span>{hasCampaign ? "مشاهدهٔ طرح و راهکارها" : "مشاهدهٔ راهکارها"}</span>
          <span className={styles.arrow}><ArrowLeft size={17} /></span>
        </span>
      </div>
    </article>
  );
}
