import type { CatalogPage } from "./types";

/** Sample digital catalog — replace/copy for real clients. */
export const demoSalonCatalog: CatalogPage = {
  slug: "demo-salon",
  businessName: "سالن زیبایی نمونه",
  tagline: "کاتالوگ دیجیتال خدمات و نمونه‌کارها",
  seoTitle: "سالن زیبایی نمونه | کاتالوگ دیجیتال",
  seoDescription:
    "مشاهده خدمات، قیمت‌ها و نمونه‌کارهای سالن زیبایی نمونه؛ رزرو و تماس مستقیم از کاتالوگ دیجیتال.",
  theme: {
    main: "#be185d",
    deep: "#9d174d",
    soft: "#fdf2f8",
    ink: "#831843",
  },
  hero: {
    title: "زیبایی، با مسیر رزرو روشن",
    lead: "خدمات سالن، نمونه‌کارها و راه‌های تماس در یک صفحه؛ لینک را برای مشتری بفرستید یا در بیو بگذارید.",
    image: "/images/beauty-salon/hero.webp",
    ctaLabel: "مشاهده خدمات",
    ctaHref: "#services",
  },
  about: {
    title: "درباره سالن",
    text: "این صفحه یک نمونه کاتالوگ دیجیتال است. برای هر کسب‌وکار واقعی، محتوا، تصویر و رنگ‌بندی اختصاصی جایگزین می‌شود.",
  },
  services: [
    {
      title: "کوتاهی و اصلاح مو",
      description: "مشاوره فرم صورت و اصلاح متناسب با سبک شما",
      duration: "۴۵ دقیقه",
      price: "از ۸۵۰٬۰۰۰ تومان",
    },
    {
      title: "رنگ و هایلایت",
      description: "انتخاب رنگ با تست پوست و مراقبت بعد از کار",
      duration: "۹۰ دقیقه",
      price: "از ۲٬۴۰۰٬۰۰۰ تومان",
    },
    {
      title: "خدمات ناخن",
      description: "مانیکور، ژلیش و طراحی ساده یا اختصاصی",
      duration: "۶۰ دقیقه",
      price: "از ۷۵۰٬۰۰۰ تومان",
    },
    {
      title: "میکاپ و شینیون",
      description: "آماده‌سازی برای مهمانی، عقد و مناسبت‌ها",
      duration: "۷۵ دقیقه",
      price: "از ۱٬۸۰۰٬۰۰۰ تومان",
    },
  ],
  gallery: [
    {
      src: "/images/beauty-salon/menu.webp",
      alt: "نمونه منوی خدمات سالن",
      caption: "منوی خدمات",
    },
    {
      src: "/images/beauty-salon/nails.webp",
      alt: "نمونه خدمات ناخن",
      caption: "ناخن",
    },
    {
      src: "/images/beauty-salon/branding.webp",
      alt: "نمونه‌کار هویت بصری و فضای سالن",
      caption: "فضا و برند",
    },
    {
      src: "/images/beauty-salon/website.webp",
      alt: "نمونه ویترین دیجیتال سالن",
      caption: "ویترین دیجیتال",
    },
  ],
  contact: {
    phoneLabel: "۰۹۳۸۵۶۳۱۵۲۲",
    phoneHref: "tel:+989385631522",
    instagram: "@demo.salon",
    instagramHref: "https://www.instagram.com/",
    address: "مشهد، نمونه — آدرس در نسخه واقعی تکمیل می‌شود",
    hours: "همه‌روزه ۹ تا ۲۱",
  },
  updatedAt: "2026-11-10",
};
