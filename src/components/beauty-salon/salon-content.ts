import type { FAQItem } from "@/lib/types";

export const SALON_INDUSTRY = "beauty-salons";
export const CAMPAIGN_CAPACITY = 10;
export const CAMPAIGN_FILLED_SEATS = 6;
export const CAMPAIGN_TITLE = "طرح ۱۰ سالن: کاتالوگ دیجیتال و هویت بصری رایگان";

export type GiftKey = "catalog" | "identity";

export const giftLabels: Record<GiftKey, string> = {
  catalog: "کاتالوگ دیجیتال",
  identity: "هویت بصری",
};

export const salonProblems: { id: string; statement: string; insight: string; gift: GiftKey }[] = [
  { id: "dm-price", statement: "مشتری‌ها قیمت خدمات را مدام در دایرکت می‌پرسند.", insight: "هر بار جواب‌دادن دستی یعنی وقت شما، و هر جواب دیر یعنی مشتری‌ای که سراغ سالن دیگری می‌رود.", gift: "catalog" },
  { id: "price-list", statement: "لیست خدمات و قیمت‌ها جای مشخصی ندارد یا به‌روز نیست.", insight: "وقتی مشتری نمی‌داند دقیقاً چه خدماتی دارید، معمولاً فقط همان یک خدمت همیشگی را رزرو می‌کند.", gift: "catalog" },
  { id: "portfolio", statement: "مشتری جدید نمی‌تواند نمونه‌کارهای هر خدمت را یک‌جا ببیند.", insight: "نمونه‌کارها لای پست‌ها گم می‌شوند و مشتری برای پیداکردنشان حوصله ندارد.", gift: "catalog" },
  { id: "new-service", statement: "خدمت تازه‌ای که اضافه می‌کنیم، دیده نمی‌شود.", insight: "خدمت جدید بدون یک جای ثابت برای معرفی، بعد از چند استوری فراموش می‌شود.", gift: "catalog" },
  { id: "logo", statement: "سالن لوگوی حرفه‌ای ندارد یا لوگو را خودمان سرهم کرده‌ایم.", insight: "لوگو اولین نشانهٔ حرفه‌ای‌بودن است؛ مشتری قبل از دیدن کارتان، آن را می‌بیند.", gift: "identity" },
  { id: "feed", statement: "پست‌ها و استوری‌های پیج رنگ و حال‌وهوای ثابتی ندارند.", insight: "پیج ناهماهنگ، کار خوب را هم معمولی نشان می‌دهد.", gift: "identity" },
  { id: "card", statement: "کارت ویزیت نداریم یا از ظاهرش راضی نیستیم.", insight: "کارت ویزیت تنها چیزی است که مشتری بعد از رفتن، از سالن شما با خودش نگه می‌دارد.", gift: "identity" },
  { id: "lookalike", statement: "ظاهر سالن ما شبیه سالن‌های اطراف است.", insight: "وقتی همه شبیه هم‌اند، مشتری فقط قیمت را مقایسه می‌کند.", gift: "identity" },
];

export const salonServiceTypes = ["کوتاهی و حالت مو", "رنگ و لایت", "کراتین و احیا", "ناخن", "مژه و ابرو", "پاکسازی پوست", "میکاپ و شینیون", "عروس"];

export type BrandPaletteId = "rose" | "navy" | "nude" | "plum";

export const brandPalettes: { id: BrandPaletteId; label: string; tagline: string; main: string; soft: string; ink: string; accent: string }[] = [
  { id: "rose", label: "رز طلایی", tagline: "زیبایی با حس گرم", main: "#b0685b", soft: "#f6e3dc", ink: "#3b2420", accent: "#d9a273" },
  { id: "navy", label: "سرمه‌ای لوکس", tagline: "تجربه‌ای لوکس و خاص", main: "#1b2f52", soft: "#e8ecf3", ink: "#121c30", accent: "#c8a26b" },
  { id: "nude", label: "نود مینیمال", tagline: "ساده، طبیعی، ماندگار", main: "#9a7f6c", soft: "#f3ede6", ink: "#3a3029", accent: "#c9b29c" },
  { id: "plum", label: "بنفش شیک", tagline: "جسور و متفاوت", main: "#6d3f6b", soft: "#f1e6f0", ink: "#2c1a2b", accent: "#d39bb5" },
];

export const bookingDemo = {
  days: [
    { id: "sat", label: "شنبه", date: "۱۰" },
    { id: "sun", label: "یکشنبه", date: "۱۱" },
    { id: "mon", label: "دوشنبه", date: "۱۲" },
    { id: "tue", label: "سه‌شنبه", date: "۱۳" },
    { id: "wed", label: "چهارشنبه", date: "۱۴" },
  ],
  slots: ["۱۰:۰۰", "۱۱:۳۰", "۱۳:۰۰", "۱۵:۳۰", "۱۷:۰۰", "۱۸:۳۰"],
  booked: { sat: ["۱۱:۳۰", "۱۷:۰۰"], sun: ["۱۰:۰۰"], mon: ["۱۳:۰۰", "۱۵:۳۰", "۱۸:۳۰"], tue: [], wed: ["۱۰:۰۰", "۱۱:۳۰"] } as Record<string, string[]>,
};

export const catalogDemo = [
  { id: "hair", label: "مو", items: [{ title: "کوتاهی و براشینگ", meta: "۴۵ دقیقه" }, { title: "رنگ و لایت", meta: "۳ ساعت" }, { title: "کراتین", meta: "۲ ساعت" }] },
  { id: "nail", label: "ناخن", items: [{ title: "کاشت ژل", meta: "۹۰ دقیقه" }, { title: "مانیکور", meta: "۴۰ دقیقه" }, { title: "طراحی ناخن", meta: "۳۰ دقیقه" }] },
  { id: "face", label: "پوست و مژه", items: [{ title: "پاکسازی پوست", meta: "۶۰ دقیقه" }, { title: "لیفت مژه", meta: "۵۰ دقیقه" }, { title: "اصلاح ابرو", meta: "۲۰ دقیقه" }] },
];

export const salonFaq: FAQItem[] = [
  { id: "campaign-free", category: "services-pricing", question: "واقعاً رایگان است؟", answer: "بله — فقط برای حداکثر ۱۰ سالن منتخب این طرح. برای این ۱۰ سالن، هزینه طراحی کاتالوگ دیجیتال و هویت بصری دریافت نمی‌شود. این طرح با سفارش عادی خدمات مثل طراحی لوگو در صفحات قیمت‌دار سایت متفاوت است؛ اگر جزء ۱۰ سالن منتخب نباشید، خدمات طبق تعرفه‌های اعلام‌شده انجام می‌شود. خدمات اضافه مثل چاپ کارت ویزیت هم جداگانه و فقط با تأیید شماست." },
  { id: "campaign-catalog", category: "general", question: "کاتالوگ دیجیتال دقیقاً چیست؟", answer: "یک صفحهٔ موبایلی شامل خدمات، قیمت‌ها و نمونه‌کارهای سالن شما. لینکش را در بیو اینستاگرام و واتساپ می‌گذارید یا QR آن را روی میز پذیرش؛ دیگر لازم نیست قیمت‌ها را تک‌تک در دایرکت بفرستید." },
  { id: "campaign-identity", category: "general", question: "هویت بصری شامل چه چیزهایی است؟", answer: "لوگو، رنگ‌ها و فونت سالن و قواعد استفاده از آن‌ها؛ تا پیج، کارت ویزیت و کاتالوگ شما یک ظاهر هماهنگ و قابل تشخیص داشته باشند." },
  { id: "campaign-select", category: "process-timeline", question: "۱۰ سالن چطور انتخاب می‌شوند؟", answer: "همهٔ درخواست‌ها بررسی می‌شود و با سالن‌های منتخب تماس می‌گیریم. پاسخ‌های تست و آدرس پیج به ما کمک می‌کند سالن‌هایی را انتخاب کنیم که بیشترین نتیجه را از این طرح می‌گیرند." },
  { id: "campaign-solo", category: "general", question: "آرایشگر مستقلم و سالن بزرگی ندارم؛ می‌توانم شرکت کنم؟", answer: "بله. طرح برای سالن‌ها و آرایشگرهای مستقل فعال است؛ اندازهٔ سالن ملاک انتخاب نیست." },
];
