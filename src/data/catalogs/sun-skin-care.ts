import type { CatalogPage } from "./types";

/** Digital rendering based on the Sun Skin Care catalog supplied by the user. */
export const sunSkinCareCatalog: CatalogPage = {
  slug: "sun-skin-care",
  businessName: "Sun Skin Care",
  tagline: "خدمات مراقبت و زیبایی پوست",
  seoTitle: "کاتالوگ خدمات و قیمت‌ها | Sun Skin Care",
  seoDescription:
    "فهرست خدمات مراقبت پوست Sun Skin Care، شامل انواع فیشال، پاکسازی و ماساژ؛ مشاهده قیمت‌های درج‌شده و تماس مستقیم.",
  theme: {
    main: "#b78333",
    deep: "#251d16",
    soft: "#faf2e5",
    ink: "#593d19",
  },
  hero: {
    title: "مراقبت از پوست، با انتخابی آگاهانه",
    lead: "خدمات و قیمت‌های Sun Skin Care را ببینید و برای دریافت جزئیات یا رزرو، مستقیم تماس بگیرید.",
    image: "/images/catalogs/sun-skin-care/services/vip.webp",
    ctaLabel: "دیدن خدمات و قیمت‌ها",
    ctaHref: "#services",
  },
  about: {
    title: "خدمات پوست و زیبایی Sun Skin Care",
    text: "فهرست زیر بر اساس دو طرح کاتالوگ ارائه‌شده آماده شده است. قیمت‌ها همان مقادیر درج‌شده در طرح‌ها هستند؛ برای اطلاع از قیمت و شرایط به‌روز، پیش از مراجعه با مجموعه تماس بگیرید.",
  },
  services: [
    { title: "فیشال کلاسیک", description: "پاکسازی، آبرسانی و احیای طبیعی پوست", price: "۱٬۲۰۰٬۰۰۰ تومان", image: "/images/catalogs/sun-skin-care/services/classic.webp" },
    { title: "فیشال VIP", description: "مراقبت کامل پوست با پروتکل اختصاصی", price: "۱٬۵۰۰٬۰۰۰ تا ۲٬۰۰۰٬۰۰۰ تومان", image: "/images/catalogs/sun-skin-care/services/vip.webp" },
    { title: "فیشال آبرسانی", description: "افزایش رطوبت، نرمی و شفافیت پوست", price: "۱٬۲۰۰٬۰۰۰ تومان", image: "/images/catalogs/sun-skin-care/services/hydration.webp" },
    { title: "فیشال لیفت", description: "سفت‌کننده و جوان‌ساز پوست با اثر لیفتینگ", price: "۱٬۲۰۰٬۰۰۰ تومان", image: "/images/catalogs/sun-skin-care/services/lift.webp" },
    { title: "فیشال دست", description: "مراقبت، تغذیه و جوان‌سازی پوست دست", price: "۱٬۰۰۰٬۰۰۰ تومان", image: "/images/catalogs/sun-skin-care/services/hands.webp" },
    { title: "فیشال بدن", description: "پاکسازی و روشن‌سازی پوست بدن", price: "۸۰۰٬۰۰۰ تا ۲٬۵۰۰٬۰۰۰ تومان", image: "/images/catalogs/sun-skin-care/services/body.webp" },
    { title: "فیشال دور چشم", description: "کاهش تیرگی، پف و چروک‌های اطراف چشم", price: "۸۰۰٬۰۰۰ تومان", image: "/images/catalogs/sun-skin-care/services/eyes.webp" },
    { title: "فیشال درمان جوش", description: "کنترل چربی و کمک به کاهش التهاب آکنه", price: "۱٬۲۰۰٬۰۰۰ تومان", image: "/images/catalogs/sun-skin-care/services/acne.webp" },
    { title: "فیشال درمان لک", description: "کمک به کاهش و یکنواخت‌شدن رنگ پوست", price: "۱٬۲۰۰٬۰۰۰ تومان", image: "/images/catalogs/sun-skin-care/services/spots.webp" },
    { title: "کربوکسی‌تراپی", description: "افزایش اکسیژن‌رسانی و بهبود بافت پوست", price: "۱٬۸۰۰٬۰۰۰ تومان", image: "/images/catalogs/sun-skin-care/services/carboxy.webp" },
    { title: "آراف و لیفت", description: "خدمت مراقبت و لیفت پوست", price: "۸۰۰٬۰۰۰ تومان", image: "/images/catalogs/sun-skin-care/services/rf-lift.webp" },
    { title: "هیدرودرمی", description: "پاکسازی عمیق، آبرسانی و کمک به جذب مواد مغذی", price: "۸۰۰٬۰۰۰ تومان", image: "/images/catalogs/sun-skin-care/services/hydroderm.webp" },
    { title: "ماساژ صورت", description: "کمک به گردش خون و رفع خستگی پوست", price: "۸۰۰٬۰۰۰ تومان", image: "/images/catalogs/sun-skin-care/services/face-massage.webp" },
    { title: "ماساژ بدن", description: "رفع تنش عضلانی، آرامش و بهبود گردش خون", price: "۱٬۰۰۰٬۰۰۰ تا ۱٬۸۰۰٬۰۰۰ تومان", image: "/images/catalogs/sun-skin-care/services/body-massage.webp" },
    { title: "اسکراب اسکالپ", description: "پاکسازی عمیق پوست سر و تقویت حس تازگی", price: "۲٬۰۰۰٬۰۰۰ تومان", image: "/images/catalogs/sun-skin-care/services/scalp.webp" },
  ],
  gallery: [],
  contact: {
    phoneLabel: "۰۹۰۲۰۷۱۴۷۸۸",
    phoneHref: "tel:+989020714788",
  },
  updatedAt: "2026-11-10",
};
