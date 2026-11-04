export const REAL_ESTATE_INDUSTRY = "real-estate";

export const realEstateRequestHref = "/request?industry=real-estate";

export type BrochureItem = {
  id: string;
  title: string;
  benefit: string;
  detail: string;
  serviceSlugs: string[];
  highlight?: boolean;
};

export const brochureItems: BrochureItem[] = [
  {
    id: "business-card",
    title: "کارت ویزیت مشاور",
    benefit: "اولین برخورد، جدی و قابل اعتماد",
    detail:
      "کارت یکدست برای هر مشاور؛ نام، تخصص محله، شماره و QR تماس یا واتساپ تا بعد از بازدید گم نشود.",
    serviceSlugs: ["business-card-design", "business-card-print"],
    highlight: true,
  },
  {
    id: "letterhead",
    title: "سربرگ و اوراق اداری",
    benefit: "قرارداد و مکاتبه با ظاهر دفتر رسمی",
    detail:
      "سربرگ، برگه پیشنهاد و فرم‌های داخلی با لوگوی آژانس؛ برای مشتری، دفتر شما از بقیه متمایز دیده می‌شود.",
    serviceSlugs: ["letterhead-invoice-design"],
  },
  {
    id: "listing-sheet",
    title: "فرم و شیت معرفی فایل",
    benefit: "مشخصات ملک یک‌جا، بدون توضیح تکراری",
    detail:
      "شیت چاپی یا دیجیتال برای هر فایل: متراژ، موقعیت، امکانات و تماس مشاور؛ مناسب بازدید حضوری و ارسال در پیام‌رسان.",
    serviceSlugs: ["brochure-catalog-design"],
    highlight: true,
  },
  {
    id: "flyer",
    title: "تراکت و اعلامیه ملکی",
    benefit: "جذب مراجعه محلی دور دفتر",
    detail:
      "اعلامیه‌های فروش و اجاره با قالب ثابت برند؛ برای تابلو فایل، درب ساختمان و پخش محله.",
    serviceSlugs: ["flyer-poster-design", "flyer-brochure-print"],
  },
  {
    id: "signage",
    title: "بنر و تابلو دفتر و فایل",
    benefit: "از خیابان دیده شوید، نه فقط در دیوارها",
    detail:
      "تابلو سردر، بنر فایل و استند ویترین با QR تماس؛ رهگذر مستقیم به مشاور وصل می‌شود.",
    serviceSlugs: ["banner-design", "poster-banner-print"],
  },
  {
    id: "identity",
    title: "هویت بصری آژانس",
    benefit: "لوگو، رنگ و قواعد یکدست برای همه مشاوران",
    detail:
      "پروفایل مشاوران، کارت‌ها و پیج‌ها یک‌صدا می‌شوند؛ مشتری دفتر را به‌خاطر ظاهر حرفه‌ای‌اش به‌خاطر می‌سپارد.",
    serviceSlugs: ["logo-design", "visual-identity"],
    highlight: true,
  },
  {
    id: "website",
    title: "سایت معرفی فایل و استعلام",
    benefit: "فایل‌های به‌روز، بدون تماس‌های تکراری",
    detail:
      "صفحه معرفی آژانس، لیست فایل‌ها و فرم استعلام ملک؛ مشتری قبل از تماس، فیلتر می‌کند و درخواست ثبت می‌کند.",
    serviceSlugs: ["service-business-website"],
  },
  {
    id: "crm",
    title: "سامانه مشتریان و معاملات",
    benefit: "پیگیری فروشنده و خریدار از دست نمی‌رود",
    detail:
      "ثبت فایل، مشتری و مرحله معامله در یک جا؛ یادآوری پیگیری تا فرصت‌های تکرارشونده از بین نروند.",
    serviceSlugs: ["customer-management"],
  },
];

export const realEstateChallenges = [
  {
    id: "trust",
    title: "اعتماد در نگاه اول",
    text: "اگر ظاهر دفتر، کارت و تابلو شبیه آژانس‌های اطراف باشد، مشتری فقط قیمت کمیسیون را مقایسه می‌کند.",
  },
  {
    id: "files",
    title: "پراکندگی فایل‌ها",
    text: "فایل‌ها در دفترچه، واتساپ و دیوار پخش‌اند؛ مشاور وقت زیادی صرف پیدا کردن و دوباره توضیح‌دادن می‌کند.",
  },
  {
    id: "followup",
    title: "پیگیری ناقص",
    text: "خریدار و فروشنده قدیمی فراموش می‌شوند؛ معامله‌های تکرارشونده بدون یادآوری از دست می‌روند.",
  },
];

export const realEstatePath = [
  {
    id: "presence",
    step: "۱",
    title: "هویت و اقلام پایه دفتر",
    text: "لوگو، کارت مشاور، سربرگ و تابلو؛ ظاهر آژانس از همان روز اول جدی و یکدست می‌شود.",
  },
  {
    id: "online",
    step: "۲",
    title: "حضور آنلاین فایل‌ها",
    text: "سایت یا صفحه معرفی، فرم استعلام و شیت فایل؛ مشتری قبل از تماس، اطلاعات را می‌بیند.",
  },
  {
    id: "system",
    step: "۳",
    title: "سامانه پیگیری معامله",
    text: "ثبت مشتری و فایل، یادآوری پیگیری و نظم معاملات؛ رشد دفتر از حافظه مشاوران جدا می‌شود.",
  },
];

export const realEstateExtras = [
  {
    id: "qr",
    title: "QR تماس و واتساپ روی تابلو",
    text: "رهگذر بدون شماره‌گرفتن، مستقیم به مشاور وصل می‌شود.",
  },
  {
    id: "profiles",
    title: "پروفایل یکدست مشاوران",
    text: "عکس، تخصص محله و راه تماس همه مشاوران با یک قالب برند.",
  },
  {
    id: "starter",
    title: "بسته شروع حضور حرفه‌ای",
    text: "ترکیب کارت، سربرگ، تابلو و هویت پایه برای افتتاح یا بازطراحی دفتر.",
  },
];

export function brochureItemHref(item: BrochureItem) {
  const services = item.serviceSlugs.join(",");
  return `${realEstateRequestHref}&services=${encodeURIComponent(services)}`;
}
