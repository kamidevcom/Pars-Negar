import Link from "next/link";
import { Search } from "lucide-react";
import { BinMark } from "@/components/businesses/bin-mark";
import { BrandMark } from "@/components/ui/brand-logo";
import { Container } from "@/components/ui/container";
import { binSection, siteConfig } from "@/data/site-config";
import styles from "./bin.module.css";

export function BinAppBar({
  title,
}: {
  title?: string;
}) {
  return (
    <div className={styles.appBar}>
      <Container size="fluid" className={styles.appBarInner}>
        <div className={styles.brandCluster}>
          <Link
            href="/"
            className={styles.homeBrand}
            aria-label={`${siteConfig.name}، صفحه اصلی`}
          >
            <BrandMark className="h-8 w-7" />
          </Link>
          <span className={styles.brandDivider} aria-hidden="true" />
          <Link href="/businesses" className={styles.brand}>
            <BinMark size={30} priority className={styles.brandMarkImg} />
            <span className={styles.brandText}>
              {title ? `${title} · ${binSection.tagline}` : binSection.tagline}
            </span>
          </Link>
        </div>
        <Link href="/search" className={styles.search}>
          <Search className={`size-4 ${styles.searchIcon}`} aria-hidden="true" />
          <span className={styles.searchLabel}>
            جست‌وجوی کسب‌وکار، صنعت یا پروژه…
          </span>
        </Link>
        <div className={styles.appLinks}>
          <Link href="/businesses" className={styles.appLink}>
            کاوش
          </Link>
          <Link href="/consultation" className={styles.appLink}>
            مشاوره
          </Link>
        </div>
      </Container>
    </div>
  );
}
