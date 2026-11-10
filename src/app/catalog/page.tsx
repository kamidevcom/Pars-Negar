import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpLeft, BriefcaseBusiness, Layers3 } from "lucide-react";
import { catalogs } from "@/data/catalogs";
import styles from "./catalog-index.module.css";

export const metadata: Metadata = {
  title: "کاتالوگ کسب‌وکارها | معرفی خدمات و محصولات",
  description: "فهرست کاتالوگ‌های دیجیتال کسب‌وکارها؛ خدمات، محصولات و راه‌های ارتباطی را در یک صفحه ببینید.",
  alternates: { canonical: "/catalog" },
};

export default function CatalogIndexPage() {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <Image src="/images/catalogs/digital-catalog-hero.png" alt="نمایش کاتالوگ دیجیتال کسب‌وکار روی تلفن همراه" fill priority sizes="100vw" className={styles.heroImage} />
        <div className={styles.heroShade} />
        <div className={styles.heroContent}>
          <span className={styles.kicker}>کاتالوگ کسب‌وکارها</span>
          <h1>صفحهٔ اختصاصی هر کسب‌وکار، برای معرفی خدمات و محصولات</h1>
          <p>کاتالوگ‌های دیجیتال مجموعه‌های مختلف را ببینید؛ هر صفحه با اطلاعات، هویت و راه‌های ارتباطی همان کسب‌وکار ساخته شده است.</p>
          <div className={styles.heroActions}>
            <a className={styles.primaryButton} href="#catalog-list">دیدن کاتالوگ‌ها <ArrowLeft size={17} /></a>
            <Link className={styles.secondaryButton} href="/request?service=brochure-catalog-design">درخواست طراحی کاتالوگ</Link>
          </div>
        </div>
      </section>

      <section id="catalog-list" className={styles.intro}>
        <div className={styles.sectionHead}>
          <span className={styles.overline}>فهرست عمومی</span>
          <h2>کاتالوگ‌های کسب‌وکارها</h2>
          <p>این فهرست برای همهٔ حوزه‌هاست؛ هر مجموعه صفحهٔ مستقل خود را دارد و با اضافه‌شدن کاتالوگ‌های تازه گسترش پیدا می‌کند.</p>
        </div>
        <div className={styles.catalogGrid}>
          {catalogs.map((catalog) => (
            <article className={styles.catalogCard} key={catalog.slug}>
              <Link className={styles.catalogImage} href={`/catalog/${catalog.slug}`} aria-label={`مشاهده کاتالوگ ${catalog.businessName}`}>
                <Image src={catalog.hero.image} alt={`کاتالوگ ${catalog.businessName}`} fill sizes="(max-width: 700px) 92vw, (max-width: 1100px) 45vw, 340px" />
              </Link>
              <div className={styles.catalogInfo}>
                <span className={styles.catalogType}>کاتالوگ دیجیتال</span>
                <h3>{catalog.businessName}</h3>
                <p>{catalog.tagline}</p>
                <div className={styles.catalogMeta}><span><Layers3 size={14} /> {catalog.services.length} مورد در فهرست</span><span><BriefcaseBusiness size={14} /> {catalog.gallery.length} تصویر</span></div>
                <Link className={styles.catalogLink} href={`/catalog/${catalog.slug}`}>مشاهده کاتالوگ <ArrowUpLeft size={16} /></Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.bottomCta}>
        <div><span className={styles.overline}>کاتالوگ کسب‌وکار شما</span><h2>کاتالوگ مجموعهٔ شما هم می‌تواند اینجا باشد</h2><p>برای شروع طراحی صفحهٔ اختصاصی کسب‌وکارتان، درخواست مشاوره بفرستید.</p></div>
        <Link className={styles.primaryButton} href="/request?service=brochure-catalog-design">درخواست مشاوره <ArrowLeft size={17} /></Link>
      </section>
    </main>
  );
}
