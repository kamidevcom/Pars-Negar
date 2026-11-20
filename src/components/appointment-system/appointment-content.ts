export const APPOINTMENT_SERVICE_SLUG = "online-appointment-system";

export type DemoBusinessId = "salon" | "clinic" | "realty" | "education";

export interface DemoTheme {
  main: string;
  deep: string;
  soft: string;
  ink: string;
  panel: string;
}

export interface DemoOption {
  id: string;
  title: string;
  meta?: string;
}

export interface DemoBusinessType {
  id: DemoBusinessId;
  label: string;
  shortLabel: string;
  theme: DemoTheme;
  model: "beauty" | "medical" | "realty" | "education";
  previewTitle: string;
  previewHint: string;
  serviceLabel: string;
  staffLabel: string;
  extraLabel?: string;
  slotLabel: string;
  confirmVerb: string;
  note: string;
  services: DemoOption[];
  staff: DemoOption[];
  extras?: DemoOption[];
  days: { id: string; label: string; date: string }[];
  slots: string[];
  booked: Record<string, string[]>;
  seedReservations: {
    id: string;
    customer: string;
    service: string;
    staff: string;
    when: string;
    status: "confirmed" | "pending";
  }[];
}

export const businessTypes: DemoBusinessType[] = [
{
    id: "realty",
    label: "مشاور املاک",
    shortLabel: "املاک",
    theme: {
      main: "#0369a1",
      deep: "#0c4a6e",
      soft: "#e0f2fe",
      ink: "#0c4a6e",
      panel: "linear-gradient(165deg, #0c4a6e, #0369a1 62%, #38bdf8)",
    },
    model: "realty",
    previewTitle: "لیست بازدیدها",
    previewHint: "بازدیدهای برنامه‌ریزی‌شده مشاوران را ببینید",
    serviceLabel: "نوع درخواست",
    staffLabel: "مشاور",
    extraLabel: "محدوده",
    slotLabel: "ساعت بازدید",
    confirmVerb: "ثبت بازدید",
    note: "بازدیدها با مسیر مشاور و فایل‌های همان روز هماهنگ می‌شوند.",
    services: [
      { id: "viewing", title: "بازدید ملک", meta: "۴۰ دقیقه" },
      { id: "buy-consult", title: "مشاوره خرید", meta: "۳۰ دقیقه" },
      { id: "contract", title: "بررسی قرارداد", meta: "۴۵ دقیقه" },
    ],
    staff: [
      { id: "agent-1", title: "آقای کریمی" },
      { id: "agent-2", title: "خانم موسوی" },
      { id: "any", title: "اولین مشاور آزاد" },
    ],
    extras: [
      { id: "zone-a", title: "سعادت‌آباد" },
      { id: "zone-b", title: "پونک" },
      { id: "zone-c", title: "شهرک غرب" },
    ],
    days: [
      { id: "sat", label: "شنبه", date: "۱۵ آبان" },
      { id: "sun", label: "یکشنبه", date: "۱۶ آبان" },
      { id: "mon", label: "دوشنبه", date: "۱۷ آبان" },
      { id: "tue", label: "سه‌شنبه", date: "۱۸ آبان" },
    ],
    slots: ["۱۰:۰۰", "۱۱:۳۰", "۱۳:۰۰", "۱۵:۰۰", "۱۶:۳۰", "۱۸:۰۰"],
    booked: {
      sat: ["۱۱:۳۰", "۱۶:۳۰"],
      sun: ["۱۳:۰۰"],
      mon: ["۱۰:۰۰", "۱۵:۰۰"],
      tue: ["۱۸:۰۰"],
    },
    seedReservations: [
      {
        id: "seed-realty-1",
        customer: "آقای نوری",
        service: "بازدید ملک",
        staff: "آقای کریمی",
        when: "شنبه ۱۵ آبان · ۱۱:۳۰",
        status: "confirmed",
      },
      {
        id: "seed-realty-2",
        customer: "خانم جعفری",
        service: "مشاوره خرید",
        staff: "خانم موسوی",
        when: "شنبه ۱۵ آبان · ۱۶:۳۰",
        status: "pending",
      },
    ],
  },
{
    id: "clinic",
    label: "مطب / کلینیک",
    shortLabel: "مطب",
    theme: {
      main: "#60a5fa",
      deep: "#3b82f6",
      soft: "#eff6ff",
      ink: "#1e40af",
      panel: "linear-gradient(165deg, #3b82f6, #60a5fa 58%, #93c5fd)",
    },
    model: "medical",
    previewTitle: "لیست نوبت‌های مطب",
    previewHint: "ویزیت‌های ثبت‌شده و ظرفیت خالی را ببینید",
    serviceLabel: "نوع ویزیت",
    staffLabel: "پزشک",
    extraLabel: "اتاق / بخش",
    slotLabel: "ساعت",
    confirmVerb: "ثبت ویزیت",
    note: "ظرفیت اتاق و مدت ویزیت در رزرو اثر دارد.",
    services: [
      { id: "visit", title: "ویزیت عمومی", meta: "۲۰ دقیقه" },
      { id: "followup", title: "پیگیری درمان", meta: "۱۵ دقیقه" },
      { id: "consult", title: "مشاوره تخصصی", meta: "۳۰ دقیقه" },
    ],
    staff: [
      { id: "dr-a", title: "دکتر احمدی" },
      { id: "dr-b", title: "دکتر رضایی" },
      { id: "any", title: "اولین زمان آزاد" },
    ],
    extras: [
      { id: "room-1", title: "اتاق ۱" },
      { id: "room-2", title: "اتاق ۲" },
      { id: "lab", title: "بخش آزمایش" },
    ],
    days: [
      { id: "sat", label: "شنبه", date: "۱۵ آبان" },
      { id: "sun", label: "یکشنبه", date: "۱۶ آبان" },
      { id: "mon", label: "دوشنبه", date: "۱۷ آبان" },
      { id: "tue", label: "سه‌شنبه", date: "۱۸ آبان" },
    ],
    slots: ["۰۸:۳۰", "۰۹:۰۰", "۰۹:۳۰", "۱۰:۰۰", "۱۱:۰۰", "۱۲:۰۰", "۱۶:۰۰", "۱۶:۳۰", "۱۷:۰۰"],
    booked: {
      sat: ["۰۹:۰۰", "۱۱:۰۰", "۱۶:۳۰"],
      sun: ["۰۸:۳۰", "۱۲:۰۰"],
      mon: ["۰۹:۳۰", "۱۶:۰۰"],
      tue: ["۱۰:۰۰", "۱۷:۰۰"],
    },
    seedReservations: [
      {
        id: "seed-clinic-1",
        customer: "حسین محمدی",
        service: "ویزیت عمومی",
        staff: "دکتر احمدی",
        when: "شنبه ۱۵ آبان · ۰۹:۰۰",
        status: "confirmed",
      },
      {
        id: "seed-clinic-2",
        customer: "زهرا کریمی",
        service: "پیگیری درمان",
        staff: "دکتر رضایی",
        when: "شنبه ۱۵ آبان · ۱۶:۳۰",
        status: "confirmed",
      },
    ],
  },
{
    id: "salon",
    label: "سالن زیبایی",
    shortLabel: "سالن",
    theme: {
      main: "#c0267a",
      deep: "#9d174d",
      soft: "#fce7f3",
      ink: "#831843",
      panel: "linear-gradient(165deg, #831843, #c0267a 62%, #f472b6)",
    },
    model: "beauty",
    previewTitle: "لیست رزروهای سالن",
    previewHint: "رزروهای امروز را ببینید و نوبت تازه ثبت کنید",
    serviceLabel: "خدمت",
    staffLabel: "متخصص",
    slotLabel: "ساعت",
    confirmVerb: "ثبت نوبت",
    note: "برای خدمات طولانی می‌توان بیعانه را فعال کرد.",
    services: [
      { id: "haircut", title: "کوتاهی مو", meta: "۴۵ دقیقه" },
      { id: "color", title: "رنگ مو", meta: "۹۰ دقیقه" },
      { id: "nail", title: "خدمات ناخن", meta: "۶۰ دقیقه" },
    ],
    staff: [
      { id: "sara", title: "سارا" },
      { id: "neda", title: "ندا" },
      { id: "any", title: "هر متخصص آزاد" },
    ],
    days: [
      { id: "sat", label: "شنبه", date: "۱۵ آبان" },
      { id: "sun", label: "یکشنبه", date: "۱۶ آبان" },
      { id: "mon", label: "دوشنبه", date: "۱۷ آبان" },
      { id: "tue", label: "سه‌شنبه", date: "۱۸ آبان" },
    ],
    slots: ["۱۰:۰۰", "۱۱:۳۰", "۱۳:۰۰", "۱۵:۳۰", "۱۷:۰۰", "۱۸:۳۰"],
    booked: { sat: ["۱۱:۳۰", "۱۷:۰۰"], sun: ["۱۳:۰۰"], mon: ["۱۰:۰۰", "۱۵:۳۰"], tue: ["۱۸:۳۰"] },
    seedReservations: [
      {
        id: "seed-salon-1",
        customer: "مریم احمدی",
        service: "رنگ مو",
        staff: "سارا",
        when: "شنبه ۱۵ آبان · ۱۱:۳۰",
        status: "confirmed",
      },
      {
        id: "seed-salon-2",
        customer: "الهام رضایی",
        service: "کوتاهی مو",
        staff: "ندا",
        when: "شنبه ۱۵ آبان · ۱۷:۰۰",
        status: "pending",
      },
    ],
  },
{
    id: "education",
    label: "مرکز آموزشی",
    shortLabel: "آموزش",
    theme: {
      main: "#c2410c",
      deep: "#9a3412",
      soft: "#ffedd5",
      ink: "#7c2d12",
      panel: "linear-gradient(165deg, #7c2d12, #c2410c 62%, #fb923c)",
    },
    model: "education",
    previewTitle: "لیست تایم کلاس‌ها",
    previewHint: "کلاس‌های رزرو شده و ظرفیت خالی را ببینید",
    serviceLabel: "کلاس",
    staffLabel: "مدرس",
    extraLabel: "کلاس / سالن",
    slotLabel: "تایم کلاس",
    confirmVerb: "ثبت کلاس",
    note: "ظرفیت کلاس و تداخل جلسات در رزرو لحاظ می‌شود.",
    services: [
      { id: "private", title: "کلاس خصوصی", meta: "۶۰ دقیقه" },
      { id: "group", title: "کلاس گروهی", meta: "۹۰ دقیقه" },
      { id: "workshop", title: "ورکشاپ فشرده", meta: "۱۲۰ دقیقه" },
    ],
    staff: [
      { id: "teacher-1", title: "استاد رضایی" },
      { id: "teacher-2", title: "استاد نوری" },
      { id: "any", title: "هر مدرس آزاد" },
    ],
    extras: [
      { id: "hall-a", title: "کلاس A" },
      { id: "hall-b", title: "کلاس B" },
      { id: "online", title: "آنلاین" },
    ],
    days: [
      { id: "sat", label: "شنبه", date: "۱۵ آبان" },
      { id: "sun", label: "یکشنبه", date: "۱۶ آبان" },
      { id: "mon", label: "دوشنبه", date: "۱۷ آبان" },
      { id: "tue", label: "سه‌شنبه", date: "۱۸ آبان" },
    ],
    slots: ["۰۹:۰۰–۱۰:۳۰", "۱۱:۰۰–۱۲:۳۰", "۱۴:۰۰–۱۵:۳۰", "۱۶:۰۰–۱۷:۳۰", "۱۸:۰۰–۱۹:۳۰"],
    booked: {
      sat: ["۱۱:۰۰–۱۲:۳۰"],
      sun: ["۰۹:۰۰–۱۰:۳۰"],
      mon: ["۱۴:۰۰–۱۵:۳۰"],
      tue: ["۱۸:۰۰–۱۹:۳۰"],
    },
    seedReservations: [
      {
        id: "seed-edu-1",
        customer: "گروه ۸ نفره",
        service: "کلاس گروهی",
        staff: "استاد رضایی",
        when: "شنبه ۱۵ آبان · ۱۱:۰۰–۱۲:۳۰",
        status: "confirmed",
      },
      {
        id: "seed-edu-2",
        customer: "سارا موسوی",
        service: "کلاس خصوصی",
        staff: "استاد نوری",
        when: "یکشنبه ۱۶ آبان · ۰۹:۰۰–۱۰:۳۰",
        status: "pending",
      },
    ],
  }
];

export const capabilityGroups = [
  {
    title: "برای مشتری",
    items: [
      "رزرو آنلاین نوبت بدون تماس تلفنی",
      "مشاهده خدمات، مدت زمان و متخصصان",
      "لغو یا تغییر زمان در چارچوب قوانین شما",
      "یادآوری پیامکی در صورت تعریف در پروژه",
    ],
  },
  {
    title: "برای تیم شما",
    items: [
      "تقویم مشترک و مدیریت ظرفیت",
      "تعریف خدمات، کارکنان و محدودیت‌ها",
      "پرونده مراجعه و سابقه مشتری",
      "گزارش عملکرد و ساعات پرتقاضا",
    ],
  },
  {
    title: "قابل افزودن به دامنه",
    items: [
      "پرداخت آنلاین یا دریافت بیعانه",
      "اتصال به سایت یا سیستم‌های فعلی",
      "نقش‌های چندسطحی برای شعب یا مدیران",
      "قابلیت‌های اختصاصی بر اساس فرایند مجموعه",
    ],
  },
];

export const pricingTiers = [
  {
    id: "basic",
    title: "پایه",
    priceLabel: "از ۵ میلیون تومان",
    text: "رزرو آنلاین، تقویم و مدیریت خدمات و کارکنان برای یک مجموعه با فرایند استاندارد.",
  },
  {
    id: "standard",
    title: "استاندارد",
    priceLabel: "حدود ۱۰ میلیون تومان",
    text: "نقش‌های بیشتر، قوانین لغو/تغییر، یادآوری و پنل مدیریت کامل‌تر برای تیم.",
  },
  {
    id: "advanced",
    title: "پیشرفته",
    priceLabel: "بر اساس دامنه پروژه",
    text: "اتصال به سایت یا سیستم‌های فعلی، گزارش‌گیری و امکانات اختصاصی بر اساس فرایند شما.",
  },
] as const;

export const suitableBusinesses = [
  {
    id: "salon",
    title: "سالن زیبایی و خدمات شخصی",
    text: "چند خدمت، چند متخصص و زمان‌های متفاوت؛ رزرو باید تداخل نداشته باشد و مشتری مسیر ساده‌ای ببیند.",
    image: "/images/services/appointment-system/businesses/salon.jpg",
    accent: "#db2777",
    soft: "#fdf2f8",
    highlight: "چند متخصص · بدون تداخل",
  },
  {
    id: "clinic",
    title: "مطب، کلینیک و مراکز درمانی",
    text: "نوبت پزشک یا کارشناس، پیگیری مراجعه و کنترل ظرفیت اتاق یا دستگاه‌ها معمولاً قوانین خاص خود را دارند.",
    image: "/images/services/appointment-system/businesses/clinic.jpg",
    accent: "#2563eb",
    soft: "#eff6ff",
    highlight: "ظرفیت اتاق · پیگیری مراجعه",
  },
  {
    id: "realty",
    title: "مشاوران املاک",
    text: "بازدید ملک، مشاوره خرید و هماهنگی مسیر مشاور با فایل‌های همان روز نیاز به زمان‌بندی دقیق دارد.",
    image: "/images/services/appointment-system/businesses/realty.jpg",
    accent: "#0284c7",
    soft: "#e0f2fe",
    highlight: "بازدید ملک · مسیر مشاور",
  },
  {
    id: "education",
    title: "مراکز آموزشی",
    text: "رزرو تایم کلاس خصوصی یا گروهی با ظرفیت سالن، مدرس و تداخل جلسات باید هماهنگ باشد.",
    image: "/images/services/appointment-system/businesses/education.jpg",
    accent: "#ea580c",
    soft: "#fff7ed",
    highlight: "کلاس گروهی · ظرفیت سالن",
  },
] as const;

export const comparisonRows = [
  {
    topic: "انطباق با فرایند",
    ready: "باید خود را با قالب نرم‌افزار هماهنگ کنید",
    custom: "قوانین نوبت، نقش‌ها و مسیر رزرو مطابق کسب‌وکار شما تعریف می‌شود",
  },
  {
    topic: "ظاهر و تجربه",
    ready: "پوسته محدود و شبیه به سایر کاربران همان سامانه",
    custom: "تجربه رزرو و پنل مدیریت هم‌راستا با برند و مسیر مشتری شما",
  },
  {
    topic: "اتصال و توسعه",
    ready: "به امکانات و API تعریف‌شده همان محصول محدود می‌ماند",
    custom: "اتصال و توسعه مرحله‌ای بر اساس نیاز واقعی پروژه",
  },
  {
    topic: "زمان شروع",
    ready: "معمولاً سریع‌تر برای نیازهای استاندارد",
    custom: "نیاز به تحلیل و ساخت دارد؛ برای نیازهای خاص ارزش بیشتری می‌سازد",
  },
];

export const capabilityModules = [
  {
    title: "خدمات، کارکنان و شعب",
    text: "تعریف خدمات، مدت زمان، متخصصان و در صورت نیاز چند شعبه یا اتاق در یک ساختار مشخص.",
  },
  {
    title: "زمان‌بندی، لغو و ظرفیت",
    text: "تقویم رزرو، فاصله بین نوبت‌ها، ظرفیت خالی و قوانین لغو یا تغییر زمان مطابق کار شما.",
  },
  {
    title: "پرداخت آنلاین و پیامک",
    text: "در صورت نیاز، بیعانه، پرداخت آنلاین و یادآوری پیامکی به مسیر رزرو اضافه می‌شود.",
  },
  {
    title: "اتصال به سایت و سیستم‌های فعلی",
    text: "لینک به سایت، CRM یا ابزارهای موجود کسب‌وکار تا اطلاعات پراکنده نماند.",
  },
  {
    title: "گزارش‌گیری و نقش‌های دسترسی",
    text: "دسترسی چندسطحی برای تیم و گزارش‌هایی از ساعات پرتقاضا، لغوها و عملکرد رزرو.",
  },
];

export const processSteps = [
  {
    title: "نیازسنجی و دامنه",
    text: "فرایند فعلی نوبت‌دهی، نقاط درد و اولویت امکانات مشخص می‌شود.",
  },
  {
    title: "طراحی تجربه و ساختار",
    text: "مسیر رزرو مشتری، پنل تیم و قوانین زمان‌بندی طراحی می‌شود.",
  },
  {
    title: "توسعه و تست",
    text: "سامانه مرحله‌ای ساخته و با سناریوهای واقعی شما آزمایش می‌شود.",
  },
  {
    title: "تحویل، آموزش و پشتیبانی",
    text: "تیم آموزش می‌بیند و مسیر پشتیبانی و توسعه بعدی روشن می‌شود.",
  },
];

export const localCoverage = {
  eyebrow: "پوشش محلی مشهد",
  title: "طراحی سایت نوبت‌دهی در مشهد برای سالن، مطب و کلینیک",
  lead:
    "دفتر پارس نگار در مشهد است. سامانه رزرو نوبت را برای سالن زیبایی، مطب، کلینیک و مجموعه‌های خدماتی همین شهر و اطراف طراحی می‌کنیم؛ با نیازسنجی حضوری یا هماهنگی از راه دور.",
  points: [
    "جلسه نیازسنجی حضوری در مشهد یا بررسی آنلاین فرایند نوبت‌دهی شما",
    "طراحی مسیر رزرو و پنل مدیریت بر اساس خدمات، متخصصان و قوانین واقعی مجموعه",
    "اتصال به سایت فعلی یا راه‌اندازی صفحه رزرو مستقل، طبق اولویت پروژه",
    "شروع از ۵ میلیون تومان برای نسخه پایه؛ مبلغ نهایی پس از تثبیت دامنه",
  ],
  articleHref: "/blog/mashhad-appointment-website-design",
  articleLabel: "راهنمای طراحی سایت نوبت‌دهی در مشهد",
  ctaHref: "/request?service=online-appointment-system",
  ctaLabel: "ثبت درخواست طراحی نوبت‌دهی",
} as const;

export const featureOptions = [
  { id: "online-booking", label: "رزرو آنلاین توسط مشتری" },
  { id: "calendar", label: "تقویم و مدیریت زمان‌بندی" },
  { id: "staff-services", label: "تعریف خدمات، کارکنان و ظرفیت" },
  { id: "deposit", label: "پرداخت آنلاین یا بیعانه" },
  { id: "sms", label: "یادآوری پیامکی" },
  { id: "reschedule", label: "لغو و تغییر زمان نوبت" },
  { id: "crm", label: "مدیریت مشتریان و سوابق مراجعه" },
  { id: "reports", label: "گزارش‌گیری و تحلیل عملکرد" },
  { id: "integrations", label: "اتصال به سایت یا سیستم‌های دیگر" },
  { id: "custom", label: "قابلیت اختصاصی برای فرایند مجموعه" },
] as const;
