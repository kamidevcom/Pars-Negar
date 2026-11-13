import type { BusinessProfile } from "@/lib/types";

/**
 * BIN / بین — public business archive profiles.
 * Editorial research entries first; demo placeholders stay at the end.
 */
export const businesses: BusinessProfile[] = [
  {
    id: "biz-nexa-group",
    slug: "nexa-group",
    name: "گروه نکسا",
    nameEn: "NEXA Group",
    summary:
      "گروه نکسا مجموعه‌ای ایرانی در سرمایه‌گذاری، توسعه و ساخت پروژه‌های ساختمانی است؛ تمرکز اصلی‌اش ساختمان‌های مسکونی با طراحی معماری و تجربه سکونت است.",
    seoDescription:
      "شناسنامه گروه نکسا (NEXA Group): توسعه املاک و ساخت‌وساز در تهران، پروژه‌هایی مثل فونیکس، سایدپارک و سدرُس، همکاران، منابع رسمی و ارزیابی تحریریه بین.",
    industry: "توسعه املاک و ساخت‌وساز",
    city: "تهران",
    country: "ایران",
    foundedYear: "۲۰۰۵",
    activityStatus: "فعال",
    address: "تهران، بلوار ایوانک، خیابان سیمای ایران، کوچه سیزدهم، پلاک ۱۵",
    phone: "۰۲۱-۵۲۱۹۸",
    coverImage: "/images/businesses/nexa-group/business-cover.png",
    logoUrl: "/images/businesses/nexa-group/logo.png",
    gallery: [
      {
        src: "/images/businesses/nexa-group/phoenix.png",
        alt: "پروژه فونیکس — منبع: سایت رسمی نکسا",
        caption: "فونیکس",
      },
      {
        src: "/images/businesses/nexa-group/cedrus.jpg",
        alt: "پروژه سدرُس — منبع: سایت رسمی نکسا",
        caption: "سدرُس",
      },
      {
        src: "/images/businesses/nexa-group/lumen.jpg",
        alt: "پروژه لومن — منبع: سایت رسمی نکسا",
        caption: "لومن",
      },
    ],
    introduction: [
      "گروه نکسا مجموعه‌ای ایرانی در حوزه سرمایه‌گذاری، توسعه و ساخت پروژه‌های ساختمانی است؛ تمرکز اصلی‌اش ساختمان‌های مسکونی با تاکید بر طراحی معماری و تجربه سکونت است.",
      "در معرفی رسمی، نکسا به جزئیات معماری، کیفیت ساخت و خدمات پس از تحویل و مدیریت ساختمان اشاره می‌کند. این توصیف بازتاب گفته‌های شرکت است، نه ارزیابی مستقل کیفیت پروژه‌ها.",
      "محور اصلی فعالیت نکسا، توسعه و ساخت پروژه‌های ملکی است. شرکت در پروژه‌های خود با دفترهای معماری و مجموعه‌های اجرایی مختلف همکاری می‌کند؛ بنابراین نباید طراحی همه پروژه‌ها را مستقیماً به تیم داخلی نکسا نسبت داد.",
    ],
    introductionHighlights: [
      "سرمایه‌گذاری، توسعه و ساخت پروژه‌های ساختمانی",
      "طراحی معماری و تجربه سکونت",
      "جزئیات معماری، کیفیت ساخت و خدمات پس از تحویل",
      "توسعه و ساخت پروژه‌های ملکی",
      "دفترهای معماری و مجموعه‌های اجرایی مختلف",
    ],
    accuracyNote:
      "در لینکدین سال تأسیس ۲۰۰۵ آمده، اما صفحهٔ رسمی About NEXA از ۲۰۰۸ می‌گوید. منابع عمومی این اختلاف را روشن نمی‌کنند؛ سال قطعی تأسیس باید از خود شرکت تأیید شود.",
    editorialNote:
      "اطلاعات و تصاویر پروژه‌ها از منابع عمومی، از جمله صفحات رسمی nexagroup.net، گردآوری و در ۱۶ آبان ۱۴۰۵ بازبینی شده‌اند.",
    editorialReport: [
      {
        title: "جمع‌بندی تحریریه",
        text:
          "نکسا تلاش می‌کند ساختمان را نه فقط یک دارایی فیزیکی، بلکه تجربه‌ای طراحی‌شده از زندگی معرفی کند. ترکیب معماری شاخص، هویت برند، فناوری و خدمات رفاهی، این مجموعه را از الگوی سنتی ساخت‌وساز متمایز می‌کند. از نگاه تحریریه، معماری برای نکسا هم ابزار خلق فضاست و هم بخشی از استراتژی تجاری و اعتبار برند. همکاری با معماران و توجه به جزئیات تجربهٔ سکونت، این رویکرد را تقویت می‌کند.",
      },
      {
        title: "مدل کسب‌وکار و شیوهٔ اجرا",
        text:
          "در معرفی رسمی، مدل نکسا از ساخت فراتر می‌رود: سرمایه‌گذاری و توسعه، مدیریت یا اجرای ساخت، تحویل و خدمات بهره‌برداری. گروه بازوهایی برای مدیریت ساخت، اجرای پروژه، طراحی داخلی و مدیریت ساختمان دارد و هم‌زمان با دفترهای معماری بیرونی کار می‌کند. این ترکیب نشان‌دهندهٔ مدلی یکپارچه و پروژه‌محور است؛ نکسا در بخش‌های مختلف چرخه، نقش هماهنگ‌کننده و توسعه‌دهنده را حفظ می‌کند.",
      },
      {
        title: "جایگاه و مقیاس فعالیت",
        text:
          "پروژه‌های ثبت‌شدهٔ نکسا عمدتاً مسکونی و معماری‌محورند و در سعادت‌آباد، شهرک غرب تهران و خوانسار دیده می‌شوند. لینکدین شرکت از نزدیک به ۴۰ پروژه از سال ۲۰۰۸ می‌گوید؛ این عدد اظهار خود شرکت است و ارزیابی مستقلی از کل سبد پروژه‌ها در دسترس نیست. دربارهٔ تعداد واحدهای سایدپارک هم اختلافی دیده می‌شود: نکسا ۱۶۴ و شریک فناوری پروژه ۱۵۶ واحد نوشته‌اند؛ در این شناسنامه عدد صفحهٔ رسمی نکسا آمده است. با توجه به تداوم حضور، پروژه‌های شناخته‌شده و فعالیت رسانه‌ای، تحریریهٔ بین نکسا را از نام‌های قابل‌توجه توسعهٔ مسکونی سطح بالای تهران می‌داند؛ رتبه یا سهم بازار مستقلی برای این ارزیابی منتشر نشده است.",
      },
      {
        title: "ساختار سازمانی و فرهنگ کاری",
        text:
          "ساختار رسمی نکسا بازوهایی برای مدیریت ساخت، اجرای پروژه، طراحی داخلی و مدیریت ساختمان دارد؛ این تقسیم کار با مدلی پروژه‌محور و متکی به هماهنگی تخصص‌ها سازگار است. شرکت در محتوای عمومی از آموزش درون‌سازمانی و همسویی تیم‌ها گفته است. این‌ها تصویر رویکرد سازمانی خود نکسا را نشان می‌دهند، اما برای داوری دربارهٔ فرهنگ روزمره یا تجربهٔ کارکنان، دادهٔ مستقل و قابل‌مقایسه در دست نیست.",
      },
      {
        title: "اعتبار معماری و عملکرد واقعی",
        text:
          "پروژهٔ سدرُس در فهرست برندگان WAF 2019 در بخش Completed Housing آمده است. جایزه به پروژه و دفتر معماری Nextoffice نسبت داده شده؛ باید آن را اعتبار معماری پروژه دانست، نه جایزهٔ سازمانی نکسا. از سوی دیگر، بزرگ‌تر شدن مقیاس پروژه‌ها آزمونی جدی برای کنترل کیفیت و حفظ هویت طراحی‌محور است. ارزش امکانات هوشمند و رفاهی هم در کارایی، هزینهٔ نگهداری و رضایت ساکنان در گذر زمان سنجیده می‌شود؛ داده‌های مستقل دربارهٔ این تجربه‌ها هنوز محدودند.",
      },
      {
        title: "ارزیابی نهایی BIN",
        text:
          "نکسا نمونهٔ قابل‌توجهی از حرکت صنعت ساختمان به سمت توسعهٔ املاک برندمحور و تجربه‌محور است. نقطهٔ قوت مشهودش، پیوند معماری، هویت برند و خدمات پس از تحویل در چند پروژه است. موفقیت این رویکرد در طول زمان با حفظ کیفیت، تحقق وعده‌ها و ارزش پایدار برای ساکنان روشن می‌شود. به همین دلیل در بررسی هر پروژه باید وضعیت تحویل، نقش دقیق نکسا، امکانات و کیفیت خدمات بهره‌برداری را جداگانه سنجید.",
      },
    ],
    profileVerification: "bin-editorial",
    services: [
      "سرمایه‌گذاری ساختمانی",
      "ساخت ساختمان‌های مسکونی",
      "توسعه پروژه‌های ملکی",
      "همکاری با طراحان معماری",
      "خدمات مرتبط با ساختمان و مدیریت پس از تحویل",
    ],
    projects: [
      {
        name: "فونیکس (Phoenix)",
        summary:
          "پروژهٔ مسکونی در سعادت‌آباد تهران. طبق صفحهٔ رسمی نکسا: ۵۹ واحد، ۱۵ طبقه، طراحی محسن تاج‌الدین و احسان کرمی (استودیو چلنج)، پیمانکار نکساتک، بازه ۲۰۲۱–۲۰۲۵. به‌عنوان برندهٔ سومین مسابقهٔ معماری نکسا معرفی شده است.",
        location: "سعادت‌آباد، تهران",
        year: "۲۰۲۱–۲۰۲۵",
        units: "۵۹ واحد",
        architect: "محسن تاج‌الدین، احسان کرمی (Challenge Studio)",
        role: "کارفرما / توسعه‌دهنده؛ پیمانکار: NEXATECH",
        completionStatus: "در حال ساخت (طبق معرفی رسمی)",
        imageUrl: "/images/businesses/nexa-group/phoenix.png",
        status: "business-stated",
      },
      {
        name: "سایدپارک (Side Park)",
        summary:
          "پروژهٔ مسکونی کنار پارک شهری در سعادت‌آباد. طبق صفحهٔ رسمی نکسا: حدود ۱۶۴ واحد، ۱۵ طبقه، بازه ۲۰۲۰–۲۰۲۵؛ معماران علیرضا شرافتی، پانته‌آ اسلامی (Arsh4d Studio) و کامیاب پرنیانچی؛ پیمانکار نکساتک.",
        location: "سعادت‌آباد، تهران",
        year: "۲۰۲۰–۲۰۲۵",
        units: "۱۶۴ واحد",
        architect: "علیرضا شرافتی، پانته‌آ اسلامی، کامیاب پرنیانچی",
        role: "کارفرما / توسعه‌دهنده؛ پیمانکار: NEXA Tech",
        completionStatus: "بازه اعلام‌شده ۲۰۲۰–۲۰۲۵",
        imageUrl: "/images/businesses/nexa-group/side-park.png",
        status: "business-stated",
      },
      {
        name: "ایوان‌خانه (Ivan Khaneh)",
        summary:
          "پروژهٔ مسکونی در خوانسار اصفهان. طبق صفحهٔ رسمی نکسا: ۱۸ واحد، ۵ طبقه، بازه ۲۰۱۹–۲۰۲۲؛ معمار مسعود حاتمی (دفتر دیدا)؛ پیمانکار Nexa Line. در WAF 2023 به‌عنوان Highly Commended معرفی شده است.",
        location: "خوانسار، اصفهان",
        year: "۲۰۱۹–۲۰۲۲",
        units: "۱۸ واحد",
        architect: "مسعود حاتمی (Dida Office)",
        role: "توسعه‌دهنده؛ پیمانکار: Nexa Line",
        completionStatus: "تکمیل‌شده (طبق معرفی رسمی)",
        imageUrl: "/images/businesses/nexa-group/ivan-khaneh.png",
        status: "business-stated",
      },
      {
        name: "آندو (ANDO)",
        summary:
          "ویلاآپارتمان در شهرک غرب تهران (خیابان ایران‌زمین). طبق صفحهٔ رسمی نکسا: ۸ واحد، ۷ طبقه، بازه ۲۰۲۰–۲۰۲۴؛ معمار علیرضا تغابنی (Next Office)؛ پیمانکار NEXA LINE.",
        location: "شهرک غرب، تهران",
        year: "۲۰۲۰–۲۰۲۴",
        units: "۸ واحد",
        architect: "علیرضا تغابنی (Next Office)",
        role: "توسعه‌دهنده؛ پیمانکار: NEXA LINE",
        completionStatus: "بازه اعلام‌شده ۲۰۲۰–۲۰۲۴",
        imageUrl: "/images/businesses/nexa-group/ando.webp",
        status: "business-stated",
      },
      {
        name: "لومن (Lumen)",
        summary:
          "پروژهٔ مسکونی در سعادت‌آباد. طبق صفحهٔ رسمی نکسا: ۱۶ واحد، ۱۲ طبقه، بازه ۲۰۲۱–۲۰۲۴؛ معمار علیرضا تغابنی (Next Office)؛ پیمانکار NEXA Line.",
        location: "سعادت‌آباد، تهران",
        year: "۲۰۲۱–۲۰۲۴",
        units: "۱۶ واحد",
        architect: "علیرضا تغابنی (Next Office)",
        role: "توسعه‌دهنده؛ پیمانکار: NEXA Line",
        completionStatus: "بازه اعلام‌شده ۲۰۲۱–۲۰۲۴",
        imageUrl: "/images/businesses/nexa-group/lumen.jpg",
        status: "business-stated",
      },
      {
        name: "نکسوس (Nexus)",
        summary:
          "مجتمع مسکونی در سعادت‌آباد (خیابان پیوند). طبق صفحهٔ رسمی نکسا: ۲۰ واحد، ۱۰ طبقه، بازه ۲۰۱۹–۲۰۲۲؛ معمار مسعود حاتمی (Dida Office)؛ پیمانکار ایمن‌سازه فدک؛ مدیر انحصاری نکساتک.",
        location: "سعادت‌آباد، تهران",
        year: "۲۰۱۹–۲۰۲۲",
        units: "۲۰ واحد",
        architect: "مسعود حاتمی (Dida Office)",
        role: "توسعه‌دهنده؛ پیمانکار: ایمن‌سازه فدک",
        completionStatus: "تکمیل‌شده (طبق معرفی رسمی)",
        imageUrl: "/images/businesses/nexa-group/nexus.jpg",
        status: "business-stated",
      },
      {
        name: "سدرُس (Cedrus)",
        summary:
          "برج باغ مسکونی در سعادت‌آباد. طبق صفحهٔ رسمی نکسا: ۱۶ واحد، ۱۵ طبقه، بازه ۲۰۱۵–۲۰۱۸؛ معمار علیرضا تغابنی (NextOffice)؛ پیمانکار ایمن‌سازه فدک. به‌عنوان برندهٔ ردهٔ Completed Residential در WAF 2019 معرفی شده است.",
        location: "سعادت‌آباد، تهران",
        year: "۲۰۱۵–۲۰۱۸",
        units: "۱۶ واحد",
        architect: "علیرضا تغابنی (NextOffice)",
        role: "توسعه‌دهنده؛ پیمانکار: ایمن‌سازه فدک",
        completionStatus: "تکمیل‌شده (طبق معرفی رسمی)",
        imageUrl: "/images/businesses/nexa-group/cedrus.jpg",
        status: "business-stated",
      },
    ],
    people: [
      {
        name: "داوود دوست‌محمدی (Davood Doost Mohammadi)",
        role: "بنیان‌گذار و مدیرعامل",
        note: "طبق صفحهٔ About NEXA و پروفایل لینکدین.",
        linkedinUrl: "https://www.linkedin.com/in/davood-doost-mohammadi",
        status: "business-stated",
      },
      {
        name: "علیرضا آقابابایی مبارکه (Alireza Aghababaie Mobarake)",
        role: "رئیس هیئت‌مدیره",
        note: "طبق صفحهٔ About NEXA.",
        linkedinUrl: "https://www.linkedin.com/in/alireza-aghababaie-mobarake-765b3369",
        status: "business-stated",
      },
      {
        name: "مرتضی قدیانی (Morteza Ghadiani)",
        role: "عضو هیئت‌مدیره و مدیر نکساتک (NEXA Tech)",
        note: "طبق صفحهٔ About NEXA و خبر رسمی پنل سایدپارک.",
        status: "business-stated",
      },
      {
        name: "محمد اسدی (Mohammad Asadi)",
        role: "عضو هیئت‌مدیره و مدیر نکسا لاین (NEXA Line)",
        note: "طبق صفحهٔ About NEXA.",
        status: "business-stated",
      },
      {
        name: "علی فلاح (Ali Fallah)",
        role: "مدیر عملیات (COO) بخش ساخت",
        note: "طبق پروفایل لینکدین.",
        linkedinUrl: "https://www.linkedin.com/in/ali-fallah-ab6086130",
        status: "business-stated",
      },
      {
        name: "حسین شهوار (Hossein Shahvar)",
        role: "مدیر مهندسی تجاری و تدارکات",
        note: "طبق پروفایل لینکدین.",
        linkedinUrl: "https://www.linkedin.com/in/hossein-shahvar-15141261",
        status: "business-stated",
      },
      {
        name: "صادق باقری (Sadegh Bagheri)",
        role: "مدیر واحد خدمات پس از فروش",
        note: "طبق پروفایل لینکدین.",
        linkedinUrl: "https://www.linkedin.com/in/sadegh-bagheri-32888859",
        status: "business-stated",
      },
      {
        name: "مهسا حسین‌زاده (Mahsa Hosseinzadeh)",
        role: "مدیر برند و مارکتینگ",
        note: "طبق پروفایل و پست‌های لینکدین.",
        linkedinUrl: "https://www.linkedin.com/in/mahsahosseinzadeh",
        status: "business-stated",
      },
      {
        name: "محمد شرفی (Mohamad Sharafi)",
        role: "مدیر توسعه کسب‌وکار",
        note: "طبق پروفایل لینکدین.",
        linkedinUrl: "https://www.linkedin.com/in/mohamad-sharafi",
        status: "business-stated",
      },
      {
        name: "همایون شکیب (Homayoun Shakib)",
        role: "مدیر فروش",
        note: "طبق پروفایل لینکدین.",
        linkedinUrl: "https://www.linkedin.com/in/homayoun-shakib-36a38328a",
        status: "business-stated",
      },
      {
        name: "سامان گوران (Saman Gooran)",
        role: "مدیر فروش",
        note: "طبق پروفایل لینکدین.",
        linkedinUrl: "https://www.linkedin.com/in/saman-gooran-b3066028a",
        status: "business-stated",
      },
      {
        name: "مریم قاسمی (Maryam Ghasemi)",
        role: "مدیر پروژه سایدپارک",
        note: "طبق خبر رسمی نکسا دربارهٔ پنل تخصصی سایدپارک.",
        status: "business-stated",
      },
      {
        name: "نوید رفیع‌گر حقیقت (Navid Roufigar Haghighat)",
        role: "مدیر پروژه",
        note: "طبق پروفایل لینکدین.",
        linkedinUrl: "https://www.linkedin.com/in/navid-roufigar-haghighat-87735285",
        status: "business-stated",
      },
      {
        name: "جمال محمودی (Jamal Mahmoudi)",
        role: "مسئول سازه دفتر فنی",
        note: "طبق خبر رسمی نکسا دربارهٔ پنل تخصصی سایدپارک.",
        status: "business-stated",
      },
      {
        name: "ساناز ساجد (Sanaz Sajed)",
        role: "متخصص برند و بازاریابی دیجیتال",
        note: "طبق پروفایل لینکدین.",
        linkedinUrl: "https://www.linkedin.com/in/sanazsajed",
        status: "business-stated",
      },
      {
        name: "سعید فراتی (Saeed Forati)",
        role: "متخصص برند",
        note: "طبق پروفایل لینکدین.",
        linkedinUrl: "https://www.linkedin.com/in/saeed-forati",
        status: "business-stated",
      },
      {
        name: "حسن جوادی (Hasan Javadi)",
        role: "کارشناس ارشد برندینگ و مارکتینگ",
        note: "طبق پروفایل لینکدین.",
        linkedinUrl: "https://www.linkedin.com/in/hasan-javadi-63655b376",
        status: "business-stated",
      },
      {
        name: "علیرضا شرافتی (Alireza Sherafati)",
        role: "معمار پروژه سایدپارک",
        note: "طبق خبر رسمی نکسا؛ همکار معماری پروژه.",
        status: "business-stated",
      },
      {
        name: "مسعود حاتمی / دفتر دیدا",
        role: "معمار — ایوان‌خانه و نکسوس",
        note: "طبق صفحات رسمی پروژه‌ها در nexagroup.net",
        status: "business-stated",
      },
      {
        name: "علیرضا تغابنی / Next Office",
        role: "معمار — آندو، لومن و سدرُس",
        note: "طبق صفحات رسمی پروژه‌ها در nexagroup.net",
        status: "business-stated",
      },
    ],
    locations: [
      {
        label: "دفتر مرکزی",
        value: "تهران",
        status: "business-stated",
      },
      {
        label: "نشانی اعلام‌شده",
        value: "تهران، بلوار ایوانک، خیابان سیمای ایران، کوچه سیزدهم، پلاک ۱۵",
        status: "business-stated",
      },
      {
        label: "حوزه پروژه‌ها",
        value: "تهران (سعادت‌آباد) و خوانسار اصفهان در نمونه‌های مستند",
        status: "inferred",
      },
    ],
    digital: [
      {
        label: "وب‌سایت پروژه‌ها",
        value: "nexagroup.net",
        href: "https://nexagroup.net/",
        status: "verified",
      },
      {
        label: "وب‌سایت معرفی‌شده",
        value: "www.nexagroup.ir",
        href: "http://www.nexagroup.ir/",
        status: "business-stated",
      },
      {
        label: "لینکدین",
        value: "NEXA Group Iran",
        href: "https://www.linkedin.com/company/nexa-group-iran",
        status: "verified",
      },
      {
        label: "تلگرام",
        value: "t.me/nexagroup",
        href: "https://t.me/nexagroup",
        status: "verified",
      },
      {
        label: "تلفن دفتر",
        value: "۰۲۱-۵۲۱۹۸",
        href: "tel:+982152198",
        status: "business-stated",
      },
    ],
    news: [],
    sources: [
      {
        id: "src-nexa-site",
        title: "سایت رسمی NEXA Group",
        url: "https://nexagroup.net/",
        accessedAt: "2026-11-07",
      },
      {
        id: "src-nexa-phoenix",
        title: "صفحه رسمی پروژه فونیکس",
        url: "https://nexagroup.net/projects/phoenix-project/",
        accessedAt: "2026-11-07",
        note: "منبع تصویر و مشخصات پروژه.",
      },
      {
        id: "src-nexa-sidepark",
        title: "صفحه رسمی پروژه سایدپارک",
        url: "https://nexagroup.net/projects/side-park-project/",
        accessedAt: "2026-11-07",
        note: "منبع تصویر و مشخصات پروژه.",
      },
      {
        id: "src-nexa-ivan",
        title: "صفحه رسمی پروژه ایوان‌خانه",
        url: "https://nexagroup.net/projects/ivan-khaneh-project/",
        accessedAt: "2026-11-07",
        note: "منبع تصویر و مشخصات پروژه.",
      },
      {
        id: "src-nexa-ando",
        title: "صفحه رسمی پروژه آندو",
        url: "https://nexagroup.net/projects/ando-project/",
        accessedAt: "2026-11-07",
        note: "منبع تصویر و مشخصات پروژه.",
      },
      {
        id: "src-nexa-lumen",
        title: "صفحه رسمی پروژه لومن",
        url: "https://nexagroup.net/projects/lumen-project/",
        accessedAt: "2026-11-07",
        note: "منبع تصویر و مشخصات پروژه.",
      },
      {
        id: "src-nexa-nexus",
        title: "صفحه رسمی پروژه نکسوس",
        url: "https://nexagroup.net/projects/nexus-project/",
        accessedAt: "2026-11-07",
        note: "منبع تصویر و مشخصات پروژه.",
      },
      {
        id: "src-nexa-cedrus",
        title: "صفحه رسمی پروژه سدرُس",
        url: "https://nexagroup.net/projects/cedrus-project/",
        accessedAt: "2026-11-07",
        note: "منبع تصویر و مشخصات پروژه.",
      },
      {
        id: "src-nexa-1",
        title: "پروفایل رسمی NEXA Group در لینکدین؛ معرفی شرکت و سوابق پروژه‌ها",
        url: "https://www.linkedin.com/company/nexa-group-iran",
        accessedAt: "2026-11-07",
        note: "شرکت در این صفحه از نزدیک به ۴۰ پروژه از سال ۲۰۰۸ و رویکرد خدمات پس از تحویل می‌گوید.",
      },
      {
        id: "src-nexa-about",
        title: "معرفی رسمی NEXA Group؛ چرخهٔ توسعه، ساخت و بهره‌برداری",
        url: "https://nexagroup.net/about-nexa/",
        accessedAt: "2026-11-07",
      },
      {
        id: "src-nexa-organization",
        title: "ساختار رسمی گروه نکسا و بازوهای تخصصی آن",
        url: "https://nexagroup.net/our-organization/",
        accessedAt: "2026-11-07",
      },
      {
        id: "src-nexa-culture",
        title: "پست رسمی نکسا دربارهٔ آموزش و همسویی سازمانی",
        url: "https://www.linkedin.com/posts/nexa-group-iran_branding-class-activity-7425770615149686784-YgYC",
        accessedAt: "2026-11-07",
      },
      {
        id: "src-nexa-waf-cedrus",
        title: "گزارش ArchDaily از برندگان WAF 2019؛ سدرُس / Nextoffice",
        url: "https://www.archdaily.com/929658/waf-2019-day-1-winners-announced",
        accessedAt: "2026-11-07",
        note: "جایزه به پروژهٔ سدرُس و دفتر معماری Nextoffice نسبت داده شده است.",
      },
      {
        id: "src-nexa-core-sidepark",
        title: "صفحهٔ شریک فناوری پروژهٔ سایدپارک در Core",
        url: "https://core.com.tr/project/nexa-side-park/",
        accessedAt: "2026-11-07",
        note: "این منبع ۱۵۶ واحد ذکر می‌کند؛ صفحهٔ رسمی نکسا ۱۶۴ واحد را اعلام کرده است.",
      },
      {
        id: "src-nexa-linkedin-ceo",
        title: "پست رسمی نکسا درباره مدیرعامل گروه",
        url: "https://www.linkedin.com/posts/nexa-group-iran_%DA%AF%D8%B1%D9%88%D9%87%D9%86%DA%A9%D8%B3%D8%A7-%D9%85%D8%AF%DB%8C%D8%B1%D8%B9%D8%A7%D9%85%D9%84-nexagroup-activity-7129364712869289986-hToC",
        accessedAt: "2026-11-07",
      },
      {
        id: "src-nexa-linkedin-people",
        title: "صفحهٔ افراد شرکت NEXA Group در لینکدین",
        url: "https://www.linkedin.com/company/nexa-group-iran/people/",
        accessedAt: "2026-11-07",
        note: "فهرست کامل افراد پشت ورود است؛ سمت‌ها از پروفایل‌های عمومی و منابع رسمی تکمیل شده‌اند.",
      },
      {
        id: "src-nexa-sidepark-panel",
        title: "خبر رسمی پنل تخصصی طراحی و ساخت سایدپارک",
        url: "https://nexagroup.net/holding-of-the-specialized-panel-on-the-design-and-construction-of-sidepark-by-nexa-group-at-sharif-university/",
        accessedAt: "2026-11-07",
        note: "منبع سمت مریم قاسمی، مرتضی قدیانی و جمال محمودی.",
      },
      {
        id: "src-nexa-2",
        title: "کانال رسمی گروه نکسا در تلگرام",
        url: "https://t.me/nexagroup",
        accessedAt: "2026-11-07",
      },
    ],
    reviewedAt: "2026-11-07",
    publishedAt: "2026-11-07",
    isDemo: false,
  },
  {
    id: "biz-sam-coffee-roasters",
    slug: "sam-coffee-roasters",
    name: "سام کافه",
    nameEn: "Sam Coffee Roasters",
    summary:
      "سام کافه یکی از شناخته‌شده‌ترین برندهای کافه در سبک تهرانی مدرن و سطح‌بالاست؛ مجموعه‌ای در کافه‌داری، رست قهوه و فروش دانه و ابزار دم‌آوری، با تمرکز پایدار بر کیفیت و تجربهٔ مهمان.",
    seoDescription:
      "شناسنامه سام کافه (Sam Coffee Roasters) در بین: برند کافه سطح‌بالای تهران از ۱۳۹۱؛ شعب فرشته، ونک، فرمانیه، سنایی و شیراز؛ رست قهوه، هویت برند و ارزیابی تحریریه.",
    industry: "کافه، قهوه",
    city: "تهران",
    country: "ایران",
    foundedYear: "۱۳۹۱",
    activityStatus: "فعال",
    address: "تهران، خیابان فرشته، سام سنتر، طبقه اول",
    phone: "۰۲۱-۲۲۶۵۳۸۴۲",
    coverImage: "/images/businesses/sam-coffee-roasters/fereshteh.webp",
    gallery: [
      {
        src: "/images/businesses/sam-coffee-roasters/fereshteh.webp",
        alt: "سام کافه فرشته — منبع: سایت رسمی",
        caption: "فرشته",
      },
      {
        src: "/images/businesses/sam-coffee-roasters/vanak.webp",
        alt: "سام کافه ونک — منبع: سایت رسمی",
        caption: "ونک",
      },
      {
        src: "/images/businesses/sam-coffee-roasters/farmanieh.webp",
        alt: "سام کافه فرمانیه — منبع: سایت رسمی",
        caption: "فرمانیه",
      },
      {
        src: "/images/businesses/sam-coffee-roasters/sanaei.webp",
        alt: "سام کافه سنایی — منبع: سایت رسمی",
        caption: "سنایی",
      },
      {
        src: "/images/businesses/sam-coffee-roasters/shiraz.webp",
        alt: "سام کافه شیراز — منبع: سایت رسمی",
        caption: "شیراز",
      },
    ],
    introduction: [
      "سام کافه از آبان ۱۳۹۱ با کافه‌ای در مرکز تجاری سام، خیابان فرشته تهران شروع به کار کرد؛ فضای اولیه حدود ۴۰ تا ۴۲ مترمربع گزارش شده است و امروز یکی از شناخته‌شده‌ترین و سطح‌بالاترین نام‌های کافه در تهران به شمار می‌رود.",
      "برند خود را فراتر از فروش نوشیدنی معرفی می‌کند: کافه‌داری و مهمان‌نوازی، کنار تمرکز بر کیفیت، طراحی فضا و مفهوم «مهمان».",
      "مدل فعالیت امروز شامل سرو قهوه و خوراکی، رست قهوه، فروش دانه و ابزار دم‌آوری است.",
      "شعار برند: کیفیت فقط ویژگی محصول نیست.",
    ],
    introductionHighlights: [
      "شناخته‌شده‌ترین و سطح‌بالاترین نام‌های کافه در تهران",
      "کافه‌داری و مهمان‌نوازی",
      "کیفیت، طراحی فضا و مفهوم «مهمان»",
      "شعار برند: کیفیت فقط ویژگی محصول نیست",
    ],
    editorialNote:
      "این شناسنامه بر پایهٔ منابع عمومی در ۲۲ آبان ۱۴۰۵ گردآوری شده است. فهرست و تصاویر شعبه‌ها از صفحهٔ رسمی فضاها آمده‌اند.",
    editorialReport: [
      {
        title: "جمع‌بندی تحریریه",
        text:
          "سام کافه در میان کافه‌های تهران جایگاهی تثبیت‌شده و سطح‌بالا دارد: قهوه تخصصی و رست داخلی، فضای طراحی‌شده و مهمان‌نوازی دقیق. از آغاز در ۱۳۹۱، طراحی فضا بخشی از هویت برند بوده و پوشش رسانه‌های تخصصی این تصویر را تقویت کرده است. آنچه مخاطب از سام به‌خاطر می‌سپارد، ترکیب کیفیت پایدار، زیبایی‌شناسی فضا و تجربهٔ مهمان در استاندارد تهرانی لوکس است.",
      },
      {
        title: "هویت و روایت برند",
        text:
          "هویت سام روی سه ستون نشسته است: کیفیت به‌عنوان استاندارد تجربه، نه فقط طعم فنجان؛ طراحی آگاهانهٔ فضا؛ و رابطهٔ «مهمان» به‌جای مشتری. شعار کوتاه برند («کیفیت فقط ویژگی محصول نیست») همین وعده را فشرده می‌کند. سام از یک کافهٔ کوچک در فرشته، به برندی چندشعبه‌ای با رست و خرده‌فروشی دانه و ابزار رسیده، بدون اینکه روایت اصلی‌اش دربارهٔ دقت، سلیقه و مهمان‌نوازی را عوض کند. این ثبات روایی، یکی از دلایل ماندگاری نام سام در ذهن مخاطب تهرانی است.",
      },
      {
        title: "مدل کسب‌وکار",
        text:
          "فعالیت سام شامل کافه و سرو نوشیدنی و خوراکی، رست قهوه و فروش دانه، و فروش ابزار دم‌آوری در کنار سرویس کافه است. این ترکیب، برند را از یک نقطهٔ سرو نوشیدنی به مجموعه‌ای یکپارچه در فرهنگ قهوه تهران تبدیل کرده است. لینکدین، سام را مجموعه‌ای خصوصی در صنعت غذا و نوشیدنی معرفی می‌کند.",
      },
      {
        title: "شبکه شعب و مقیاس",
        text:
          "طبق صفحهٔ رسمی فضاها، سام پنج فضای فعال دارد: فرشته، ونک، فرمانیه، سنایی و شیراز. شعبهٔ نخست در فرشته همچنان پرارجاع‌ترین و نمادین‌ترین نقطهٔ هویت برند است و این شبکه، حضور سام را در نقشهٔ کافه‌های سطح‌بالای تهران و شیراز تثبیت کرده است. تعطیلی آرگو در تیر ۱۴۰۴ نمونه‌ای از بازتنظیم شبکه در مسیر مدیریت منابع بود، نه پایان مسیر رشد برند.",
      },
      {
        title: "تیم و فرهنگ کاری",
        text:
          "بنیان‌گذار شناخته‌شده، محسن مجیدی‌خواه است. نیلوفر نگار در گزارش رسانه‌ای سال ۱۴۰۴ به‌عنوان مدیر بازاریابی معرفی شده است. لینکدین از ارزیابی ۱۹ باریستا و جذب مدیر مالی برای تیم مالی پنج‌نفره خبر داده؛ این نشانه‌ها از سازمانی بالغ‌تر از یک کافهٔ تک‌شعبه‌ای حکایت می‌کنند، هرچند فهرست کامل تیم عمومی نیست.",
      },
      {
        title: "ارزیابی نهایی BIN",
        text:
          "سام کافه... برندی از نسل کافه‌های تخصصی تهران که قهوه را به تجربه‌ای طراحی‌شده تبدیل کرده است: فضای شیک و مدرن در سبک تهرانی سطح‌بالا، فرهنگی که مخاطب را «مهمان» می‌بیند نه صرفاً خریدار نوشیدنی. از فضای حدود ۴۰متری فرشته در آبان ۱۳۹۱ تا شبکهٔ امروز با پنج فضای فعال. سام مسیر رشدش را با حفظ یک روایت ثابت طی کرده است — کیفیت، سلیقه، جزئیات فضا و مهمان‌نوازی. هویت برند سام همین است: لوکسِ بی‌سروصدا، نه خلوت و مینیمال نه شلوغ و سنتی. نقطهٔ قوت مشهودش تداوم همین هویت و اعتبارش در میان شناخته‌شده‌ترین کافه‌های تهران است.",
      },
    ],
    profileVerification: "bin-editorial",
    services: [
      "سرو قهوه، نوشیدنی و خوراکی",
      "رست قهوه",
      "فروش دانه قهوه",
      "فروش ابزار دم‌آوری",
      "مهمان‌نوازی و تجربه فضای طراحی‌شده",
    ],
    projects: [
      {
        name: "فرشته",
        summary:
          "کافهٔ پرچم‌دار و نقطهٔ شروع برند از آبان ۱۳۹۱ در سام سنتر. فضای اولیه حدود ۴۰ تا ۴۲ مترمربع گزارش شده است. نشانی رسمی: فرشته، سام سنتر، طبقهٔ اول — تلفن ۰۲۱-۲۲۶۵۳۸۴۲. همان سال افتتاح، پروژه در مسابقهٔ طراحی داخلی رتبهٔ سوم بخش ساختمان‌های عمومی را کسب کرد.",
        location: "فرشته، سام سنتر، طبقه اول",
        year: "از ۱۳۹۱",
        role: "شعبهٔ پرچم‌دار",
        completionStatus: "فعال",
        imageUrl: "/images/businesses/sam-coffee-roasters/fereshteh.webp",
        status: "verified",
      },
      {
        name: "ونک",
        summary:
          "شعبهٔ ونک در نبش خیابان خدامی و آفتاب، ساختمان مادیران. تلفن: ۰۲۱-۸۶۰۹۲۱۱۴.",
        location: "ونک، ساختمان مادیران",
        year: null,
        role: "شعبه",
        completionStatus: "فعال",
        imageUrl: "/images/businesses/sam-coffee-roasters/vanak.webp",
        status: "verified",
      },
      {
        name: "فرمانیه",
        summary:
          "شعبهٔ فرمانیه در چهارراه فرمانیه، جهانبخش‌نژاد، مجتمع ای‌وان. تلفن: ۰۲۱-۲۶۸۷۹۹۴۱.",
        location: "فرمانیه، مجتمع ای‌وان",
        year: null,
        role: "شعبه",
        completionStatus: "فعال",
        imageUrl: "/images/businesses/sam-coffee-roasters/farmanieh.webp",
        status: "verified",
      },
      {
        name: "سنایی",
        summary:
          "شعبهٔ سنایی در خیابان کریمخان، خیابان سنایی، پلاک ۱۹. تلفن: ۰۲۱-۸۸۳۰۵۶۰۲.",
        location: "کریمخان، خیابان سنایی، پلاک ۱۹",
        year: null,
        role: "شعبه",
        completionStatus: "فعال",
        imageUrl: "/images/businesses/sam-coffee-roasters/sanaei.webp",
        status: "verified",
      },
      {
        name: "شیراز",
        summary:
          "شعبهٔ شیراز در پل معالی‌آباد به سمت قصردشت، نبش کوچه ۱۲۷ قصردشت، ساختمان ۱۳۴۵. تلفن: ۰۷۱۳-۶۵۳۷۶۷۱.",
        location: "شیراز، معالی‌آباد / قصردشت",
        year: null,
        role: "شعبه",
        completionStatus: "فعال",
        imageUrl: "/images/businesses/sam-coffee-roasters/shiraz.webp",
        status: "verified",
      },
    ],
    people: [
      {
        name: "محسن مجیدی‌خواه",
        role: "بنیان‌گذار",
        note: "در معرفی پادکست «طبقه ۱۶» و منابع رسمی مرتبط با افتتاحیهٔ ۱۳۹۱ آمده است.",
        status: "business-stated",
      },
      {
        name: "نیلوفر نگار",
        role: "مدیر بازاریابی",
        note: "در مصاحبهٔ دی‌ام‌برد در مرداد ۱۴۰۴ معرفی شده است.",
        status: "business-stated",
      },
    ],
    locations: [
      {
        label: "فرشته",
        value: "فرشته، سام سنتر، طبقه اول — ۰۲۱-۲۲۶۵۳۸۴۲",
        status: "verified",
      },
      {
        label: "ونک",
        value: "نبش خدامی و آفتاب، ساختمان مادیران — ۰۲۱-۸۶۰۹۲۱۱۴",
        status: "verified",
      },
      {
        label: "فرمانیه",
        value: "چهارراه فرمانیه، جهانبخش‌نژاد، مجتمع ای‌وان — ۰۲۱-۲۶۸۷۹۹۴۱",
        status: "verified",
      },
      {
        label: "سنایی",
        value: "خیابان کریمخان، خیابان سنایی، پلاک ۱۹ — ۰۲۱-۸۸۳۰۵۶۰۲",
        status: "verified",
      },
      {
        label: "شیراز",
        value: "پل معالی‌آباد به سمت قصردشت، نبش کوچه ۱۲۷ قصردشت، ساختمان ۱۳۴۵ — ۰۷۱۳-۶۵۳۷۶۷۱",
        status: "verified",
      },
      {
        label: "آرگو",
        value: "تعطیل‌شده پس از ۳۱ تیر ۱۴۰۴",
        status: "verified",
      },
    ],
    digital: [
      {
        label: "وب‌سایت",
        value: "samcoffeeroasters.com",
        href: "https://www.samcoffeeroasters.com/",
        status: "verified",
      },
      {
        label: "اینستاگرام",
        value: "@samcoffeeroasters",
        href: "https://www.instagram.com/samcoffeeroasters/",
        status: "verified",
      },
      {
        label: "لینکدین",
        value: "Sam Coffee Roasters",
        href: "https://www.linkedin.com/company/sam-coffee-roasters",
        status: "verified",
      },
      {
        label: "تلفن دفتر",
        value: "۰۲۱-۲۲۶۵۳۸۴۲",
        href: "tel:+982122653842",
        status: "business-stated",
      },
    ],
    news: [
      {
        title: "گفت‌وگوی بنیان‌گذار در پادکست طبقه ۱۶",
        date: "۱۴۰۴",
        summary:
          "محسن مجیدی‌خواه در قسمت ۱۸۵ «طبقه ۱۶» دربارهٔ شکل‌گیری برند، کیفیت، طراحی فضا و فرهنگ قهوه صحبت کرد؛ روایتی از رشد سام از فضای کوچک فرشته تا مجموعهٔ چندشعبه‌ای با رستری.",
        status: "verified",
      },
      {
        title: "تعطیلی شعبه آرگو",
        date: "تیر ۱۴۰۴",
        summary:
          "سام کافه اعلام کرد پس از آخرین دورهمی در ۳۱ تیر، شعبهٔ آرگو تعطیل می‌شود؛ تصمیم با مدیریت منابع و شرایط نامطمئن مرتبط دانسته شد.",
        status: "verified",
      },
      {
        title: "همکاری محتوایی با اتود",
        date: "۱۴۰۵",
        summary:
          "سام کافه و گروه مشاورهٔ کسب‌وکار اتود پروژهٔ «یک فصل مشترک» را برای گردآوری تجربهٔ مدیران دربارهٔ تصمیم‌گیری در بحران معرفی کردند.",
        status: "business-stated",
      },
      {
        title: "ارزیابی مهارت باریستاها",
        date: "۱۴ و ۱۵ شهریور ۱۴۰۵",
        summary:
          "رویداد سنجش استخراج اسپرسو، ثبات کیفیت و روند کار با حضور ۱۹ باریستا و داوران مهمان در لینکدین مجموعه اعلام شد.",
        status: "business-stated",
      },
      {
        title: "جذب مدیر مالی",
        date: "۱۴۰۵",
        summary:
          "در لینکدین مجموعه، آگهی جذب مدیر مالی برای تیم مالی پنج‌نفره منتشر شده است؛ نشانه‌ای از ساختار سازمانی گسترده‌تر از یک کافهٔ تک‌شعبه‌ای.",
        status: "business-stated",
      },
    ],
    sources: [
      {
        id: "src-sam-site",
        title: "وب‌سایت رسمی سام کافی رسترز",
        url: "https://www.samcoffeeroasters.com/",
        accessedAt: "2026-11-13",
      },
      {
        id: "src-sam-spaces",
        title: "صفحهٔ فضاها / شعبه‌ها در سایت رسمی",
        url: "https://www.samcoffeeroasters.com/spaces",
        accessedAt: "2026-11-13",
      },
      {
        id: "src-sam-linkedin",
        title: "صفحهٔ شرکت Sam Coffee Roasters در لینکدین",
        url: "https://www.linkedin.com/company/sam-coffee-roasters",
        accessedAt: "2026-11-13",
        note: "منبع شعار کیفیت/تجربه، سال تأسیس ۱۳۹۱ و اخبار تیمی.",
      },
      {
        id: "src-sam-instagram",
        title: "حساب اینستاگرام @samcoffeeroasters",
        url: "https://www.instagram.com/samcoffeeroasters/",
        accessedAt: "2026-11-13",
      },
      {
        id: "src-sam-dmboard",
        title: "مصاحبهٔ دی‌ام‌برد با نیلوفر نگار، مدیر بازاریابی سام کافه",
        url: "https://dmboard.media/professional/interviews/niloofarnegar-samcoffee/",
        accessedAt: "2026-11-13",
        note: "منبع سمت مدیر بازاریابی و زمینهٔ تصمیم تعطیلی آرگو در گزارش‌های ۱۴۰۴.",
      },
      {
        id: "src-sam-tabaghe16",
        title: "پادکست طبقه ۱۶ — قسمت ۱۸۵، گفت‌وگو با محسن مجیدی‌خواه",
        url: "https://shows.acast.com/tabaghe16/episodes/185-mohsen-majidkhah-founder-of-sam-coffee",
        accessedAt: "2026-11-13",
        note: "منبع معرفی بنیان‌گذار و روایت رشد از فضای حدود ۴۰متری به مجموعهٔ چندشعبه‌ای با رستری.",
      },
      {
        id: "src-sam-argo-media",
        title: "گزارش‌های رسانه‌ای دربارهٔ کافه آرگو و تعطیلی تیر ۱۴۰۴",
        accessedAt: "2026-11-13",
        note: "از جمله پوشش مرتبط با ایران‌وایر و اعلام رسمی تعطیلی پس از ۳۱ تیر.",
      },
      {
        id: "src-sam-architecture",
        title: "صفحهٔ معماران پروژهٔ کافه سام (افتتاحیه ۱۳۹۱)",
        accessedAt: "2026-11-13",
        note: "ثبت تکمیل کافه در ۱۳۹۱، سفارش‌دهنده محسن مجیدی‌خواه و رتبهٔ سوم مسابقهٔ طراحی داخلی.",
      },
      {
        id: "src-sam-local-guide-1405",
        title: "راهنمای محلی تهران — آبان ۱۴۰۵",
        accessedAt: "2026-11-13",
        note: "پوشش جایگاه سام در تهران و اشاره به رست، دانه و ابزار دم‌آوری؛ فهرست شعب فعال از صفحهٔ رسمی فضاها مبنا قرار گرفته است.",
      },
    ],
    reviewedAt: "2026-11-13",
    publishedAt: "2026-11-13",
    isDemo: false,
  },
  {
    id: "biz-sample-atelier",
    slug: "sample-design-atelier",
    name: "آتلیه نمونهٔ طراحی",
    nameEn: "Sample Design Atelier",
    summary:
      "پروفایل آزمایشی یک استودیوی فرضی طراحی هویت بصری — فقط برای تست فهرست و صفحهٔ جزئیات BIN.",
    industry: "طراحی و هویت بصری",
    city: "مشهد",
    country: "ایران",
    foundedYear: null,
    activityStatus: "نامشخص",
    coverImage: "/images/covers/photos/brand-design.webp",
    gallery: [
      {
        src: "/images/portfolio/beauty-salon-identity.webp",
        alt: "نمونه فضای هویت بصری",
      },
      {
        src: "/images/home/brand-studio.webp",
        alt: "فضای استودیوی طراحی",
      },
    ],
    introduction: [
      "این کسب‌وکار واقعی نیست. محتوا برای آزمایش نمایش سکشن‌ها، وضعیت «نامشخص» و بلوک منابع ساخته شده است.",
    ],
    services: ["طراحی لوگو", "هویت بصری"],
    projects: [
      {
        name: "پروژهٔ نمونهٔ الف",
        summary: "توضیح کوتاه آزمایشی برای کارت پروژه.",
        location: "مشهد",
        year: "۱۴۰۳",
        imageUrl: "/images/portfolio/beauty-salon-identity.webp",
        status: "demo",
      },
    ],
    people: [
      {
        name: "نامشخص",
        role: "بنیان‌گذار",
        note: null,
        status: "unknown",
      },
    ],
    locations: [
      { label: "دفتر مرکزی", value: "مشهد", status: "demo" },
      { label: "محدودهٔ خدمت", value: null, status: "unknown" },
    ],
    digital: [
      { label: "وب‌سایت", value: null, status: "unknown" },
      { label: "اینستاگرام", value: null, status: "unknown" },
    ],
    news: [],
    sources: [
      {
        id: "src-atelier-1",
        title: "دادهٔ ساختگی برای تست رابط کاربری",
        accessedAt: "2026-11-07",
        note: "هیچ منبع خارجی واقعی وجود ندارد.",
      },
    ],
    reviewedAt: "2026-11-07",
    publishedAt: "2026-11-07",
    isDemo: true,
  },
  {
    id: "biz-sample-clinic",
    slug: "sample-service-clinic",
    name: "کلینیک خدماتی نمونه",
    nameEn: "Sample Service Clinic",
    summary:
      "پروفایل آزمایشی دوم برای فیلتر صنعت و نمایش سکشن اخبار و حضور دیجیتال در BIN.",
    industry: "خدمات تخصصی",
    city: null,
    country: "ایران",
    foundedYear: null,
    activityStatus: null,
    coverImage: "/images/covers/photos/website.webp",
    gallery: [
      {
        src: "/images/portfolio/service-order-system.webp",
        alt: "فضای خدماتی آزمایشی",
      },
    ],
    introduction: [
      "صفحهٔ آزمایشی برای کسب‌وکار خدماتی. شهر، سال تأسیس و جزئیات تیم عمداً خالی مانده‌اند تا حالت «نامشخص» دیده شود.",
    ],
    services: [],
    projects: [],
    people: [],
    locations: [{ label: "محل فعالیت", value: null, status: "unknown" }],
    digital: [
      {
        label: "وب‌سایت",
        value: "example.invalid",
        status: "demo",
      },
    ],
    news: [
      {
        title: "افتتاح شعبهٔ آزمایشی",
        date: "2026-01-01",
        summary: "رویداد ساختگی برای تست سکشن اخبار.",
        status: "demo",
      },
    ],
    sources: [
      {
        id: "src-clinic-1",
        title: "منبع آزمایشی بدون لینک عمومی",
        accessedAt: "2026-11-07",
        note: "پس از تحقیق واقعی جایگزین می‌شود.",
      },
    ],
    reviewedAt: "2026-11-07",
    publishedAt: "2026-11-07",
    isDemo: true,
  },
];
