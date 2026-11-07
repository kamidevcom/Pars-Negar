import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, MapPin } from "lucide-react";
import { getBusinessLocationLabel } from "@/lib/business-profile";
import { formatPersianDate } from "@/lib/format";
import type { BusinessProfile } from "@/lib/types";
import { cn } from "@/lib/utils";
import styles from "./bin.module.css";

interface BusinessCardProps {
  business: BusinessProfile;
  className?: string;
}

export function BusinessCard({ business, className }: BusinessCardProps) {
  const location = getBusinessLocationLabel(business);
  const cover = business.coverImage ?? business.imageUrl ?? business.gallery?.[0]?.src;

  return (
    <article className={cn(styles.listCard, className)}>
      <Link href={`/businesses/${business.slug}`} className="flex h-full flex-col">
        <div className={styles.listCardMedia}>
          {cover ? (
            <Image
              src={cover}
              alt={`کاور ${business.name}`}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover"
            />
          ) : null}
          <div className={styles.listCardOverlay}>
            <div className={styles.listCardLabels}>
              <span className={styles.listCardIndustry}>{business.industry}</span>
              {business.isDemo ? (
                <span className={styles.listCardDemo}>آزمایشی</span>
              ) : null}
            </div>
            {business.logoUrl ? (
              <span className={styles.listCardLogo}>
                <Image
                  src={business.logoUrl}
                  alt={`لوگوی ${business.name}`}
                  fill
                  sizes="44px"
                  className="object-contain p-1"
                />
              </span>
            ) : null}
          </div>
        </div>
        <div className={styles.listCardBody}>
          <div className={styles.listCardNameRow}>
            <h3 className={styles.listCardTitle}>{business.name}</h3>
            {business.nameEn ? (
              <span className={styles.listCardEn}>
                <bdi dir="ltr">{business.nameEn}</bdi>
              </span>
            ) : null}
          </div>
          <p className={styles.listCardSummary}>{business.summary}</p>
          <div className={styles.listCardFooter}>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5" aria-hidden="true" />
              {location}
            </span>
            <span>بررسی: {formatPersianDate(business.reviewedAt)}</span>
            <span className={styles.listCardCta}>
              مشاهده پنل
              <ArrowLeft className="size-3.5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
