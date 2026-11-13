import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AtSign,
  Clock3,
  MapPin,
  Phone,
  Sparkles,
} from "lucide-react";
import type { CatalogPage } from "@/data/catalogs";
import { siteConfig } from "@/data/site-config";
import styles from "./catalog.module.css";

interface CatalogLandingProps {
  catalog: CatalogPage;
}

export function CatalogLanding({ catalog }: CatalogLandingProps) {
  const { theme, hero, about, services, gallery, contact } = catalog;

  return (
    <div
      className={styles.page}
      data-catalog-root
      style={
        {
          "--cat-main": theme.main,
          "--cat-deep": theme.deep,
          "--cat-soft": theme.soft,
          "--cat-ink": theme.ink,
        } as CSSProperties
      }
    >
      <header className={styles.topBar}>
        <div className={styles.topBarInner}>
          <div className={styles.brandBlock}>
            {catalog.slug === "sun-skin-care" ? (
              <Image src="/images/catalogs/sun-skin-care/sun-skin-care-emblem.png" alt="لوگوی Sun Skin Care" width={64} height={64} className={styles.businessLogo} />
            ) : (
              <span className={styles.brandMark} aria-hidden="true"><Sparkles size={14} /></span>
            )}
            <div>
              <strong>{catalog.businessName}</strong>
              <small>{catalog.tagline}</small>
            </div>
          </div>
          {contact.phoneHref && contact.phoneLabel ? (
            <a href={contact.phoneHref} data-ga-location="catalog" className={styles.topPhone}>
              <Phone size={15} aria-hidden="true" />
              {contact.phoneLabel}
            </a>
          ) : null}
        </div>
      </header>

      <section className={styles.hero} aria-labelledby="catalog-hero-title">
        <Image
          src={hero.image}
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.heroImage}
        />
        <div className={styles.heroScrim} aria-hidden="true" />
        <div className={styles.heroInner}>
          <p className={styles.eyebrow}>{catalog.businessName}</p>
          <h1 id="catalog-hero-title">{hero.title}</h1>
          <p className={styles.heroLead}>{hero.lead}</p>
          <a href={hero.ctaHref} className={styles.primaryCta} data-no-transition>
            {hero.ctaLabel}
          </a>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="catalog-about-title">
        <div className={styles.sectionInner}>
          <h2 id="catalog-about-title">{about.title}</h2>
          <p className={styles.aboutText}>{about.text}</p>
        </div>
      </section>

      <section
        id="services"
        className={`${styles.section} ${styles.sectionSoft}`}
        aria-labelledby="catalog-services-title"
      >
        <div className={styles.sectionInner}>
          <h2 id="catalog-services-title">خدمات</h2>
          <div className={styles.serviceGrid}>
            {services.map((service) => (
              <article key={service.title} className={styles.serviceItem}>
                {service.image ? (
                  <div className={styles.serviceMedia}>
                    <Image src={service.image} alt={service.title} fill sizes="(max-width: 640px) 92vw, 420px" />
                  </div>
                ) : null}
                <strong>{service.title}</strong>
                {service.description ? <p>{service.description}</p> : null}
                <div className={styles.serviceMeta}>
                  {service.duration ? <span>{service.duration}</span> : null}
                  {service.price ? <em>{service.price}</em> : null}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {gallery.length > 0 ? (
        <section className={styles.section} aria-labelledby="catalog-gallery-title">
          <div className={styles.sectionInner}>
            <h2 id="catalog-gallery-title">نمونه‌کارها</h2>
            <div className={styles.galleryGrid}>
              {gallery.map((item) => (
                <figure key={item.src} className={styles.galleryItem}>
                  <div className={styles.galleryMedia}>
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 960px) 92vw, 280px"
                      className={styles.galleryImage}
                    />
                  </div>
                  {item.caption ? <figcaption>{item.caption}</figcaption> : null}
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section
        id="contact"
        className={`${styles.section} ${styles.sectionSoft}`}
        aria-labelledby="catalog-contact-title"
      >
        <div className={styles.sectionInner}>
          <h2 id="catalog-contact-title">تماس و رزرو</h2>
          <div className={styles.contactPanel}>
            <ul className={styles.contactList}>
              {contact.phoneHref && contact.phoneLabel ? (
                <li>
                  <Phone size={16} aria-hidden="true" />
                  <a href={contact.phoneHref}>{contact.phoneLabel}</a>
                </li>
              ) : null}
              {contact.instagramHref && contact.instagram ? (
                <li>
                  <AtSign size={16} aria-hidden="true" />
                  <a href={contact.instagramHref} target="_blank" rel="noopener noreferrer">
                    {contact.instagram}
                  </a>
                </li>
              ) : null}
              {contact.address ? (
                <li>
                  <MapPin size={16} aria-hidden="true" />
                  {contact.mapHref ? (
                    <a href={contact.mapHref} target="_blank" rel="noopener noreferrer">
                      {contact.address}
                    </a>
                  ) : (
                    <span>{contact.address}</span>
                  )}
                </li>
              ) : null}
              {contact.hours ? (
                <li>
                  <Clock3 size={16} aria-hidden="true" />
                  <span>{contact.hours}</span>
                </li>
              ) : null}
            </ul>
            {contact.phoneHref ? (
              <a href={contact.phoneHref} className={styles.primaryCta}>
                تماس برای رزرو
              </a>
            ) : null}
          </div>
        </div>
      </section>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <span>
            کاتالوگ دیجیتال {catalog.businessName}
          </span>
          <Link href="/" className={styles.footerCredit}>
            طراحی با {siteConfig.name}
          </Link>
        </div>
      </footer>
    </div>
  );
}
