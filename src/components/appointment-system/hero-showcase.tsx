"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./appointment.module.css";

const slides = [
  {
    id: "realty",
    label: "مشاور املاک",
    title: "سیستم رزرو وقت املاک",
    caption: "رزرو بازدید و هماهنگی مشاور",
    src: "/images/services/appointment-system/hero-slides/realty.jpg",
    alt: "نمونه سیستم نوبت‌دهی برای مشاور املاک",
  },
  {
    id: "clinic",
    label: "مطب / کلینیک",
    title: "سیستم نوبت‌دهی آنلاین",
    caption: "زمان‌بندی ویزیت و ظرفیت پزشک",
    src: "/images/services/appointment-system/hero-slides/clinic.jpg",
    alt: "نمونه سیستم نوبت‌دهی برای مطب و کلینیک",
  },
  {
    id: "salon",
    label: "سالن زیبایی",
    title: "سیستم رزرو آرایشگاه آنلاین",
    caption: "رزرو خدمت و انتخاب متخصص",
    src: "/images/services/appointment-system/hero-slides/salon.jpg",
    alt: "نمونه سیستم نوبت‌دهی برای سالن زیبایی",
  },
  {
    id: "education",
    label: "مرکز آموزشی",
    title: "سیستم رزرو کلاس‌های آموزشی",
    caption: "زمان‌بندی کلاس و ظرفیت سالن",
    src: "/images/services/appointment-system/hero-slides/education.jpg",
    alt: "نمونه سیستم نوبت‌دهی برای مرکز آموزشی",
  },
] as const;

export function HeroShowcase() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [paused]);

  const go = (offset: number) => {
    setActive((current) => (current + offset + slides.length) % slides.length);
  };

  return (
    <div
      className={styles.heroSlider}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className={styles.heroSliderViewport}>
        {slides.map((slide, index) => (
          <figure
            key={slide.id}
            className={`${styles.heroSlide} ${index === active ? styles.heroSlideOn : ""}`}
            aria-hidden={index !== active}
          >
            <div className={styles.heroSlideMedia} style={{ position: "relative" }}>
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                priority={index === 0}
                sizes="(max-width: 768px) 100vw, 56vw"
                className={styles.heroSlideImage}
              />
            </div>
            <figcaption className={styles.heroSlideCaption}>
              <div className={styles.heroSlideCopy}>
                <strong>{slide.title}</strong>
                <span>{slide.caption}</span>
              </div>
              <em className={styles.heroSlideBadge}>{slide.label}</em>
            </figcaption>
          </figure>
        ))}
      </div>

      <div className={styles.heroSliderControls}>
        <button
          type="button"
          className={styles.heroSliderArrow}
          aria-label="اسلاید قبلی"
          onClick={() => go(-1)}
        >
          <ChevronRight size={16} aria-hidden="true" />
        </button>
        <div className={styles.heroSliderDots} role="tablist" aria-label="اسلایدهای نمونه">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-label={slide.label}
              className={`${styles.heroSliderDot} ${index === active ? styles.heroSliderDotOn : ""}`}
              onClick={() => setActive(index)}
            />
          ))}
        </div>
        <button
          type="button"
          className={styles.heroSliderArrow}
          aria-label="اسلاید بعدی"
          onClick={() => go(1)}
        >
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
