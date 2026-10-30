"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
    image: "/images/home/hero/brand-identity-hero.webp",
    slugs: ["logo-design", "visual-identity"],
    href: "/services/logo-design",
  },
  {
    title: "چاپ و اقلام تبلیغاتی",
    description: "طراحی و چاپ هماهنگ با برند، همراه یک طراحی رایگان در هر سفارش چاپ.",
    image: "/images/home/hero/print.webp",
    slugs: ["business-card-print", "flyer-brochure-print"],
    href: "/services/business-card-print",
  },
  {
    title: "وب‌سایت و سیستم‌های کسب‌وکار",
    description: "حضور آنلاین و ابزارهای مدیریتی متناسب با روند واقعی کسب‌وکار شما.",
    image: "/images/home/hero/digital-systems.webp",
    slugs: ["service-business-website", "customer-management"],
    href: "/services/service-business-website",
  },
];

export function HomeHeroCarousel({ services }: { services: HeroService[] }) {
  const [active, setActive] = useState(0);
  const [outgoing, setOutgoing] = useState<number | null>(null);
  const exitTimer = useRef<number | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const slides: (typeof slideGroups[number] | "brand")[] = ["brand", ...slideGroups];
  const navigateTo = (next: number) => {
    if (next === active) return;
    if (exitTimer.current !== null) window.clearTimeout(exitTimer.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOutgoing(null);
      setActive(next);
      return;
    }
    setOutgoing(active);
    setActive(next);
    exitTimer.current = window.setTimeout(() => setOutgoing(null), 1000);
  };
  const changeSlide = (offset: number) => {
    navigateTo((active + offset + slides.length) % slides.length);
  };

  const renderSlide = (index: number, isExiting = false) => {
    const slide = slides[index];
    return (
      <div key={index} aria-hidden={isExiting || undefined} className={`${styles.slideLayer} ${isExiting ? styles.slideExiting : styles.slideEntering}`}>
        {slide === "brand" ? (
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
          <div className={`${styles.serviceSlide} ${index === 1 ? styles.printSlide : index === 2 ? styles.digitalSlide : styles.systemsSlide}`}>
            <div className={styles.slideArtwork} aria-hidden="true">
              <Image src={slide.image} alt="" fill sizes="(max-width: 639px) 100vw, (max-width: 1023px) 85vw, (max-width: 1152px) 50vw, 540px" />
              <span className={styles.slideArtworkMark}><BrandMark className="h-6 w-5" /></span>
            </div>
            <div className={`${styles.slideContent} ${index === 1 ? styles.printContent : index === 2 ? styles.digitalContent : styles.systemsContent}`}>
              <div className={styles.slideTop}>
                <p className={styles.slideEyebrow}>خدمات پارس نگار</p>
                <h2>{slide.title}</h2>
                <p className={styles.slideDescription}>{slide.description}</p>
              </div>
              <ul className={styles.slideServices}>
                {slide.slugs.map((slug) => {
                  const service = services.find((item) => item.slug === slug);
                  return service ? <li key={service.slug}><Link href={`/services/${service.slug}`}>{service.title}<ArrowLeft size={14} aria-hidden="true" /></Link></li> : null;
                })}
              </ul>
              <Link href={slide.href} className={styles.slideAction}>مشاهده همه خدمات این حوزه <ArrowLeft size={15} aria-hidden="true" /></Link>
            </div>
          </div>
        )}
      </div>
    );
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
      changeSlide(1);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [active, changeSlide, isFocused, isHovered, slides.length]);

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
        {outgoing !== null ? renderSlide(outgoing, true) : null}
        {renderSlide(active)}
        <div className={styles.carouselControls}>
          <button type="button" onClick={() => changeSlide(-1)} aria-label="اسلاید قبلی" className={styles.carouselArrow}>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
          <div className={styles.carouselDots} role="group" aria-label="انتخاب اسلاید">
            {slides.map((_, index) => (
              <button key={index} type="button" onClick={() => navigateTo(index)} aria-label={`نمایش اسلاید ${toPersianDigits(index + 1)}`} aria-current={active === index ? "true" : undefined} className={active === index ? styles.activeDot : styles.dot} />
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
