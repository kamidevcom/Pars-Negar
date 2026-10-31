"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowLeft, ArrowRight, ArrowUpLeft, Clock, Sparkles } from "lucide-react";
import { formatServicePrice } from "@/lib/format";
import { serviceCoverSrc } from "@/lib/covers";
import type { Service } from "@/lib/types";
import { AddServiceButton } from "@/components/services/service-order-cart";
import styles from "./popular-services-carousel.module.css";

type PopularService = Pick<Service, "id" | "slug" | "title" | "summary" | "categorySlug" | "priceAmount" | "priceType" | "timeline" | "featured">;

const categoryLabels: Record<Service["categorySlug"], string> = {
  "design-brand": "طراحی و هویت بصری",
  print: "چاپ و اقلام تبلیغاتی",
  "web-digital": "وب‌سایت و دیجیتال",
  "business-systems": "سیستم‌های کسب‌وکار",
};

export function PopularServicesCarousel({ services }: { services: PopularService[] }) {
  const railRef = useRef<HTMLDivElement>(null);

  function move(direction: "next" | "previous") {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({
      left: (direction === "next" ? -1 : 1) * Math.max(280, rail.clientWidth * 0.78),
      behavior: "smooth",
    });
  }

  return (
    <section className={styles.section} aria-labelledby="popular-services-heading">
      <div className={styles.inner}>
        <div className={styles.headingRow}>
          <div className={styles.headingCopy}>
            <p className={styles.eyebrow}><Sparkles size={15} aria-hidden="true" /> خدمات پرکاربرد</p>
            <h2 id="popular-services-heading">از این خدمات شروع کنید</h2>
            <p>چند انتخاب پرطرفدار برای شروع؛ جزئیات، زمان اجرا و قیمت هر خدمت را ببینید.</p>
          </div>
          <div className={styles.controls} aria-label="کنترل اسلایدر خدمات">
            <button type="button" onClick={() => move("previous")} aria-label="خدمات قبلی"><ArrowRight size={18} aria-hidden="true" /></button>
            <button type="button" onClick={() => move("next")} aria-label="خدمات بعدی"><ArrowLeft size={18} aria-hidden="true" /></button>
          </div>
        </div>

        <div ref={railRef} className={styles.rail} role="list" aria-label="خدمات پرکاربرد پارس نگار">
          {services.map((service, index) => (
            <article key={service.slug} className={styles.card} role="listitem">
              <Link href={`/services/${service.slug}`} className={styles.cardLink} aria-label={`جزئیات ${service.title}`}>
                <div className={styles.imageWrap}>
                  <Image src={serviceCoverSrc(service.slug)} alt="" fill sizes="(max-width: 639px) 82vw, (max-width: 1023px) 42vw, 300px" className={styles.image} />
                  <span className={styles.category}>{categoryLabels[service.categorySlug]}</span>
                  {service.featured ? <span className={styles.popular}>پرتقاضا</span> : null}
                  <span className={styles.number} aria-hidden="true">{new Intl.NumberFormat("fa-IR", { minimumIntegerDigits: 2 }).format(index + 1)}</span>
                </div>
                <div className={styles.body}>
                  <h3>{service.title}</h3>
                  <p className={styles.summary}>{service.summary}</p>
                  <div className={styles.meta}>
                    {service.timeline ? <span className={styles.timeline}><Clock size={14} aria-hidden="true" />{service.timeline}</span> : <span />}
                    <strong>{formatServicePrice(service)}</strong>
                  </div>
                  <span className={styles.details}>جزئیات خدمت <ArrowUpLeft size={17} aria-hidden="true" /></span>
                </div>
              </Link>
              <div className={styles.addAction}>
                <AddServiceButton service={service} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
