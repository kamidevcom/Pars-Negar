import type { ServiceCategorySlug } from "@/lib/types";

export interface BusinessNeed {
  id: string;
  problem: string;
  solution: string;
  href: string;
  categorySlug: ServiceCategorySlug;
}

export const businessNeeds: BusinessNeed[] = [
  {
    id: "need-scattered-identity",
    problem: "لوگو و اقلاممان با هم هماهنگ نیست و برند پراکنده به نظر می‌رسد.",
    solution: "هویت بصری منسجم",
    href: "/services/visual-identity",
    categorySlug: "design-brand",
  },
  {
    id: "need-no-online-presence",
    problem: "سایت نداریم و مشتریان فقط از طریق تماس تلفنی با ما در ارتباط‌اند.",
    solution: "سایت کسب‌وکار خدماتی",
    href: "/services/service-business-website",
    categorySlug: "web-digital",
  },
  {
    id: "need-quote-requests",
    problem: "درخواست‌های قیمت در دایرکت و پیام‌رسان‌ها گم می‌شود.",
    solution: "فرم استعلام و پیگیری",
    href: "/services/customer-management",
    categorySlug: "business-systems",
  },
  {
    id: "need-print-quality",
    problem: "کارت و اقلام چاپی‌مان کیفیت خوبی ندارند و با هویت برند نمی‌خوانند.",
    solution: "چاپ هماهنگ با برند",
    href: "/services/business-card-print",
    categorySlug: "print",
  },
  {
    id: "need-manual-orders",
    problem: "سفارش‌ها دستی ثبت می‌شوند و وضعیت هرکدام را باید از چند نفر پرسید.",
    solution: "سامانه مدیریت سفارش",
    href: "/services/order-management",
    categorySlug: "business-systems",
  },
  {
    id: "need-appointment-booking",
    problem: "نوبت‌ها با تماس و دایرکت هماهنگ می‌شود و تداخل زمانی زیاد است.",
    solution: "طراحی سایت نوبت‌دهی در مشهد",
    href: "/services/online-appointment-system",
    categorySlug: "business-systems",
  },
  {
    id: "need-old-website",
    problem: "سایت قدیمی داریم؛ کند است و کسی مسئول به‌روزرسانی آن نیست.",
    solution: "بهبود و نگهداری سایت",
    href: "/services/website-maintenance",
    categorySlug: "web-digital",
  },


];
