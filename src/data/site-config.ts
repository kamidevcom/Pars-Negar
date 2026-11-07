import type {
  ContactConfiguration,
  NavItem,
  ProcessStep,
} from "@/lib/types";

export const siteConfig = {
  name: "پارس نگار",
  nameEn: "Pars Negar",
  tagline: "از نیاز تا راهکار، از ایده تا اجرا",
  supportingTagline: "یک مسیر منسجم برای توسعه کسب‌وکار شما",
  description:
    "پارس نگار در مشهد ارائه‌دهنده طراحی لوگو، هویت بصری، چاپ تبلیغاتی، طراحی سایت و سیستم‌سازی کسب‌وکار است. برای بررسی نیاز و دریافت مشاوره اقدام کنید.",
  siteUrl: "https://pars-negar-co.ir",
  defaultOgLocale: "fa_IR",
  /** Official eNamad trust seal — keep HTML attributes exactly as issued. */
  enamad: {
    enabled: true,
    id: "8505353",
    code: "KZEKw8PrATIKX9765sAsRZL1KL7Qeg5h",
    href: "https://trustseal.enamad.ir/?id=8505353&Code=KZEKw8PrATIKX9765sAsRZL1KL7Qeg5h",
    logoSrc:
      "https://trustseal.enamad.ir/logo.aspx?id=8505353&Code=KZEKw8PrATIKX9765sAsRZL1KL7Qeg5h",
  },
};

export const binSection = {
  name: "BIN",
  nameFa: "بین",
  title: "BIN — بین",
  tagline: "شبکه اطلاعات کسب‌وکارها",
  description:
    "بخش «بین» برای معرفی و دسترس‌پذیر کردن اطلاعات عمومی کسب‌وکارهاست؛ تا مخاطبان بتوانند با حوزهٔ فعالیت، خدمات، راه‌های ارتباطی و شواهد منتشرشدهٔ هر مجموعه آشنا شوند و مسیر جست‌وجوی مناسب‌تری پیدا کنند.",
  href: "/businesses",
};

export const mainNav: NavItem[] = [
  { label: "خانه", href: "/" },
  { label: "خدمات", href: "/services" },
  { label: "بسته‌ها", href: "/packages" },
  { label: "حوزه‌های فعالیت", href: "/industries" },
  { label: "نمونه‌کارها", href: "/portfolio" },
  { label: "BIN", href: "/businesses", description: "بین — شناسنامه کسب‌وکارها" },
  { label: "درباره ما", href: "/about" },
  { label: "مجله", href: "/blog" },
  { label: "تماس با ما", href: "/contact" },
];

export const aboutNav: NavItem[] = [
  { label: "درباره پارس نگار", href: "/about" },
  { label: "فرایند همکاری", href: "/process" },
  { label: "سؤالات متداول", href: "/faq" },
];

export const servicesNav: NavItem[] = [
  { label: "همه خدمات", href: "/services" },
  { label: "طراحی و هویت بصری", href: "/categories/design-brand" },
  { label: "چاپ و اقلام تبلیغاتی", href: "/categories/print" },
  { label: "وب‌سایت و راهکارهای دیجیتال", href: "/categories/web-digital" },
  { label: "سیستم‌های کسب‌وکار و اتوماسیون", href: "/categories/business-systems" },
];

export const footerLegalNav: NavItem[] = [
  { label: "حریم خصوصی", href: "/privacy" },
  { label: "شرایط و قوانین", href: "/terms" },
];

export const contactConfig: ContactConfiguration = {
  channels: [
    {
      label: "شماره اصلی",
      value: "۰۹۳۸۵۶۳۱۵۲۲",
      href: "tel:+989385631522",
      isPlaceholder: false,
    },
    {
      label: "شماره دیگر",
      value: "۰۹۱۵۸۳۴۵۴۵۷",
      href: "tel:+989158345457",
      isPlaceholder: false,
    },
    {
      label: "نشانی دفتر",
      value: "مشهد، بلوار معلم، معلم ۱۹",
      isPlaceholder: false,
      note: "مراجعه حضوری با هماهنگی قبلی",
    },
  ],
  hours: "ساعت پاسخ‌گویی: همه‌روزه، از ساعت ۹ صبح تا ۲۲.",
  addressNote: "مراجعه حضوری با هماهنگی قبلی",
  socials: [
    {
      label: "اینستاگرام",
      href: "https://www.instagram.com/pars.negar.co/",
      configured: true,
    },
  ],
  mapConfigured: true,
  mapNote: "مشهد، بلوار معلم، معلم ۱۹ — مراجعه با هماهنگی قبلی",
  mapEmbedUrl:
    "https://www.google.com/maps?q=%D9%85%D8%B4%D9%87%D8%AF%D8%8C+%D8%A8%D9%84%D9%88%D8%A7%D8%B1+%D9%85%D8%B9%D9%84%D9%85%D8%8C+%D9%85%D8%B9%D9%84%D9%85+%DB%B1%DB%B9&output=embed",
  mapLinkUrl:
    "https://www.google.com/maps/search/?api=1&query=%D9%85%D8%B4%D9%87%D8%AF%D8%8C+%D8%A8%D9%84%D9%88%D8%A7%D8%B1+%D9%85%D8%B9%D9%84%D9%85%D8%8C+%D9%85%D8%B9%D9%84%D9%85+%DB%B1%DB%B9",
};

export const budgetRanges = [
  "هنوز مشخص نیست؛ ترجیح می‌دهم مشورت بگیرم",
  "تا ۵ میلیون تومان",
  "۵ تا ۲۰ میلیون تومان",
  "۲۰ تا ۵۰ میلیون تومان",
  "بیش از ۵۰ میلیون تومان",
];

export const timelineOptions = [
  "فوری (کمتر از دو هفته)",
  "یک ماه آینده",
  "یک تا سه ماه آینده",
  "بیش از سه ماه",
  "زمان‌بندی مشخصی ندارم",
];

export const preferredContactLabels: Record<string, string> = {
  phone: "تماس تلفنی",
  message: "پیام متنی",
  email: "ایمیل",
};

export const messageChannelLabels: Record<string, string> = {
  sms: "پیامک",
  telegram: "تلگرام",
  whatsapp: "واتساپ",
  eitaa: "ایتا",
  bale: "بله",
};

export const processSteps: ProcessStep[] = [
  {
    id: 1,
    title: "ثبت درخواست",
    summary: "شما نیاز خود را از طریق فرم ثبت می‌کنید؛ لازم نیست راهکار دقیق را بدانید.",
    details: [
      "ثبت درخواست از طریق فرم پروژه یا فرم مشاوره انجام می‌شود.",
      "اگر خدمت یا بسته مشخصی را انتخاب کرده باشید، همان انتخاب در فرم ثبت می‌شود.",
      "درخواست‌ها برای پیگیری داخلی شماره‌گذاری می‌شوند.",
    ],
    customerRole: "شرح نیاز در چند خط؛ هرچه ساده‌تر، بهتر.",
  },
  {
    id: 2,
    title: "درک نیاز کسب‌وکار",
    summary: "پیش از پیشنهاد راهکار، شرایط، هدف و محدودیت‌های شما بررسی می‌شود.",
    details: [
      "جلسه یا گفت‌وگوی اولیه برای شفاف‌سازی هدف برگزار می‌شود.",
      "وضعیت فعلی کسب‌وکار از نظر برند، حضور آنلاین و فرایندها مرور می‌شود.",
      "دغدغه اصلی شما از کارهای جانبی تفکیک می‌شود تا تمرکز پروژه مشخص شود.",
    ],
    customerRole: "پاسخ به چند پرسش کوتاه درباره هدف و اولویت‌ها.",
  },
  {
    id: 3,
    title: "پیشنهاد راهکار",
    summary: "ترکیبی از خدمات که واقعاً به هدف شما کمک می‌کند پیشنهاد می‌شود.",
    details: [
      "راهکار پیشنهادی بر اساس بودجه و اولویت شما چیده می‌شود.",
      "اگر خدمتی ضروری نباشد، صریح گفته می‌شود که در این مرحله لازم نیست.",
      "گزینه‌های جایگزین برای شروع سبک‌تر نیز ارائه می‌شود.",
    ],
    customerRole: "بررسی پیشنهاد و انتخاب مسیر مناسب.",
  },
  {
    id: 4,
    title: "تعیین دامنه، هزینه و زمان",
    summary: "قبل از شروع اجرا، محدوده کار، هزینه و زمان‌بندی روشن می‌شود.",
    details: [
      "فهرست اقلام و خروجی‌های قابل تحویل مکتوب می‌شود.",
      "زمان‌بندی مرحله‌ای و مسئولیت‌های هر طرف مشخص می‌شود.",
      "تغییرات خارج از دامنه، در قالب درخواست جداگانه بررسی می‌شود.",
    ],
    customerRole: "تأیید دامنه کار و تعیین نقطه تماس.",
  },
  {
    id: 5,
    title: "اجرا و هماهنگی",
    summary: "خدمات مرتبط به‌صورت هماهنگ پیش می‌روند و شما یک نقطه ارتباط دارید.",
    details: [
      "اجرای طراحی، چاپ، توسعه یا سیستم‌سازی بر اساس زمان‌بندی پیش می‌رود.",
      "هماهنگی بین بخش‌ها (مثلاً طراحی و چاپ) توسط پارس نگار انجام می‌شود.",
      "در نقاط مشخص، نسخه‌های میانی برای بررسی ارائه می‌شود.",
    ],
    customerRole: "بازخورد در نقاط تعیین‌شده؛ نه درگیری با جزئیات اجرا.",
  },
  {
    id: 6,
    title: "بازبینی کیفیت",
    summary: "خروجی‌ها پیش از تحویل نهایی از نظر کیفیت و انطباق با نیاز بررسی می‌شوند.",
    details: [
      "نسخه نهایی با اقلام توافق‌شده مقایسه می‌شود.",
      "اصلاحات مرحله بازبینی طبق دامنه انجام می‌شود.",
      "برای اقلام چاپی، نمونه یا مدرک چاپ بررسی می‌شود.",
    ],
    customerRole: "تأیید نهایی خروجی‌ها.",
  },
  {
    id: 7,
    title: "تحویل و پیگیری",
    summary: "تحویل خروجی‌ها، جمع‌بندی پروژه و ارائه مسیر ادامه کار.",
    details: [
      "فایل‌ها، دسترسی‌ها و مستندات تحویل داده می‌شود.",
      "راهنمای استفاده و نگهداری ارائه می‌شود.",
      "در صورت نیاز، مسیر خدمات بعدی پیشنهاد می‌شود.",
    ],
    customerRole: "دریافت خروجی‌ها و شروع استفاده عملی.",
  },
];

export const brandValues = [
  {
    title: "سادگی",
    description: "زبان و مسیر همکاری روشن است؛ بدون اصطلاحات پیچیده و مراحل مبهم.",
  },
  {
    title: "راهکار عملی",
    description: "پیشنهادها بر اساس شرایط واقعی کسب‌وکار شما و قابل اجرا هستند.",
  },
  {
    title: "شفافیت",
    description: "دامنه کار، هزینه و زمان‌بندی پیش از شروع مشخص می‌شود.",
  },
  {
    title: "هماهنگی",
    description: "خدمات مرتبط با یک نقطه ارتباط منسجم پیش می‌روند.",
  },
  {
    title: "کیفیت",
    description: "خروجی‌ها پیش از تحویل بازبینی می‌شوند و استاندارد ثابت دارند.",
  },
  {
    title: "توسعه‌پذیری",
    description: "راهکارها طوری انتخاب می‌شوند که با رشد کسب‌وکار قابل گسترش باشند.",
  },
];
