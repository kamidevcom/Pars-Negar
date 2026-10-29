"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BrandMark } from "@/components/ui/brand-logo";
import type { Service } from "@/lib/types";
import { toPersianDigits } from "@/lib/format";
import styles from "./home.module.css";

type HeroService = Pick<Service, "slug" | "title" | "summary">;

const slideGroups = [
  {
    title: "طراحی و هویت بصری",
    description: "چهره‌ای منسجم و حرفه‌ای برای برندتان؛ از لوگو تا اقلام بصری.",
    image: "/images/home/services/brand-design.webp",
    slugs: ["logo-design", "visual-identity"],
    href: "/services/logo-design",
  },
  {
    title: "چاپ و اقلام تبلیغاتی",
    description: "طراحی و چاپ هماهنگ با برند، همراه یک طراحی رایگان در هر سفارش چاپ.",
    image: "/images/home/services/print.webp",
    slugs: ["business-card-print", "flyer-brochure-print"],
    href: "/services/business-card-print",
  },
  {
    title: "وب‌سایت و سیستم‌های کسب‌وکار",
    description: "حضور آنلاین و ابزارهای مدیریتی متناسب با روند واقعی کسب‌وکار شما.",
    image: "/images/home/services/web-digital.webp",
    slugs: ["service-business-website", "customer-management"],
    href: "/services/service-business-website",
  },
];

export function HomeHeroCarousel({ services }: { services: HeroService[] }) {
  const [active, setActive] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const slides: (typeof slideGroups[number] | "brand")[] = ["brand", ...slideGroups];
  const current = slides[active];
  const changeSlide = (offset: number) => {
    setActive((index) => (index + offset + slides.length) % slides.length);
  };

  useEffect(() => {
    if (
      isHovered ||
      isFocused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActive((index) => (index + 1) % slides.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [active, isFocused, isHovered, slides.length]);

  return (
    <div className={styles.heroVisual}>
      <span className={styles.visualFold} aria-hidden="true" />
      <div
        className={styles.carousel}
        role="region"
        aria-roledescription="اسلایدر"
        aria-label="معرفی پارس نگار و خدمات"
        aria-live={isHovered || isFocused ? "polite" : "off"}
        aria-atomic="true"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocusCapture={() => setIsFocused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setIsFocused(false);
          }
        }}
      >
        {current === "brand" ? (
          <div className={styles.heroImage}>
            <Image
              src="/images/home/brand-studio.webp"
              width={1448}
              height={1086}
              alt="ترکیب اقلام هویت بصری و چاپی آبی‌وسفید در کنار لپ‌تاپ و موبایل؛ تصویر مفهومی خدمات پارس نگار"
              sizes="(max-width: 767px) 100vw, (max-width: 1023px) 85vw, (max-width: 1152px) 50vw, 540px"
              preload
            />
            <div className={styles.visualLabel} aria-hidden="true"><span className={styles.labelMark}><BrandMark className="h-8 w-7" /></span><span>طراحی، چاپ و فناوری<span>در یک مسیر هماهنگ</span></span></div>
          </div>
        ) : (
          <div className={styles.serviceSlide}>
            <div className={styles.slideTop}>
              <div className={styles.slideIntro}>
                <p className={styles.slideEyebrow}>خدمات پارس نگار</p>
                <h2>{current.title}</h2>
                <p className={styles.slideDescription}>{current.description}</p>
              </div>
              <div className={styles.slideArtwork} aria-hidden="true">
                <Image
                  src={current.image}
                  alt=""
                  fill
                  sizes="(max-width: 639px) 92px, 132px"
                />
                <span className={styles.slideArtworkMark}><BrandMark className="h-6 w-5" /></span>
              </div>
            </div>
            <ul className={styles.slideServices}>
              {current.slugs.map((slug) => {
                const service = services.find((item) => item.slug === slug);
                return service ? (
                  <li key={service.slug}>
                    <Link href={`/services/${service.slug}`}>
                      {service.title}<ArrowLeft size={14} aria-hidden="true" />
                    </Link>
                  </li>
                ) : null;
              })}
            </ul>
            <Link href={current.href} className={styles.slideAction}>
              مشاهده همه خدمات این حوزه <ArrowLeft size={15} aria-hidden="true" />
            </Link>
          </div>
        )}
        <div className={styles.carouselControls}>
          <button type="button" onClick={() => changeSlide(-1)} aria-label="اسلاید قبلی" className={styles.carouselArrow}>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
          <div className={styles.carouselDots} role="group" aria-label="انتخاب اسلاید">
            {slides.map((_, index) => (
              <button key={index} type="button" onClick={() => setActive(index)} aria-label={`نمایش اسلاید ${toPersianDigits(index + 1)}`} aria-current={active === index ? "true" : undefined} className={active === index ? styles.activeDot : styles.dot} />
            ))}
          </div>
          <button type="button" onClick={() => changeSlide(1)} aria-label="اسلاید بعدی" className={styles.carouselArrow}>
            <ArrowLeft size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
