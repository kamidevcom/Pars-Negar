export type BusinessCardMaterialId =
  | "coated"
  | "pvc"
  | "laminate"
  | "cotton"
  | "velvet";

export type BusinessCardMaterial = {
  id: BusinessCardMaterialId;
  title: string;
  badge: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  priceAmount: number;
};

export const BUSINESS_CARD_MATERIALS: BusinessCardMaterial[] = [
  {
    id: "coated",
    title: "گلاسه مات و براق",
    badge: "گلاسه",
    description:
      "سطح صاف پوشش‌دار؛ مات ظاهر رسمی و خوانا می‌سازد و براق رنگ‌ها را زنده‌تر نشان می‌دهد.",
    imageSrc: "/images/services/business-card-materials/coated.jpg",
    imageAlt: "نمونه بافت کارت ویزیت گلاسه مات و براق",
    priceAmount: 2_500_000,
  },
  {
    id: "pvc",
    title: "استخونی",
    badge: "استخونی",
    description:
      "ضخیم و سخت با حس کارت بانکی؛ برای کارت‌هایی که ماندگاری و استحکام اولویت دارند.",
    imageSrc: "/images/services/business-card-materials/pvc.jpg",
    imageAlt: "نمونه بافت کارت ویزیت استخونی",
    priceAmount: 4_500_000,
  },
  {
    id: "laminate",
    title: "لمینت",
    badge: "لمینت",
    description:
      "پوشش مقاوم در برابر رطوبت و خراش؛ مناسب کارت‌هایی که زیاد دست‌به‌دست می‌شوند.",
    imageSrc: "/images/services/business-card-materials/laminate.jpg",
    imageAlt: "نمونه بافت کارت ویزیت لمینت",
    priceAmount: 5_000_000,
  },
  {
    id: "cotton",
    title: "کتان",
    badge: "کتان",
    description:
      "بافت پارچه‌ای و الیافی که زیر انگشت حس می‌شود؛ انتخاب طبیعی و متمایز برای برند.",
    imageSrc: "/images/services/business-card-materials/cotton.jpg",
    imageAlt: "نمونه بافت کارت ویزیت کتان",
    priceAmount: 4_200_000,
  },
  {
    id: "velvet",
    title: "مخملی",
    badge: "مخملی",
    description:
      "سطح نرم و مخملی با حس لوکس؛ برای کارت‌های ویژه مدیران و مشتریان خاص.",
    imageSrc: "/images/services/business-card-materials/velvet.jpg",
    imageAlt: "نمونه بافت کارت ویزیت مخملی",
    priceAmount: 4_700_000,
  },
];
