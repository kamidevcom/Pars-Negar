import { PageHero } from "@/components/pages/page-hero";
import { Container } from "@/components/ui/container";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "شرایط و قوانین",
  description:
    "شرایط استفاده از وب‌سایت پارس نگار و چارچوب کلی همکاری، قیمت‌گذاری، بازبینی و مالکیت خروجی‌ها.",
  path: "/terms",
});

const sections = [
  {
    title: "کلیات",
    paragraphs: [
      "این صفحه چارچوب کلی استفاده از وب‌سایت پارس نگار و شرایط عمومی همکاری را توضیح می‌دهد. متن حاضر نسخه نمونه است و پیش از راه‌اندازی رسمی با نسخه نهایی جایگزین می‌شود.",
    ],
  },
  {
    title: "استفاده از وب‌سایت",
    paragraphs: [
      "محتوای این وب‌سایت — شامل متن‌ها، طرح‌ها و ساختار صفحات — برای معرفی خدمات تهیه شده است. استفاده مجدد از محتوا بدون هماهنگی مجاز نیست.",
      "اطلاعات این نسخه شامل مقادیر نمونه (مانند اطلاعات تماس و نمونه‌کارها) است و مبنای قرارداد محسوب نمی‌شود.",
    ],
  },
  {
    title: "برآورد و قیمت‌گذاری",
    paragraphs: [
      "قیمت خدمات در این وب‌سایت به‌صورت نهایی اعلام نمی‌شود؛ هر پروژه پس از بررسی دامنه کار برآورد اختصاصی دریافت می‌کند.",
      "برآورد ارائه‌شده بر اساس اطلاعاتی است که شما ثبت می‌کنید. تغییر دامنه کار می‌تواند به به‌روزرسانی برآورد و زمان‌بندی منجر شود.",
    ],
  },
  {
    title: "دامنه کار و بازبینی",
    paragraphs: [
      "فهرست اقلام قابل تحویل و تعداد بازبینی‌های هر مرحله، پیش از شروع پروژه مکتوب می‌شود. اصلاحات خارج از دامنه توافق‌شده در قالب درخواست جدید بررسی می‌شود.",
    ],
  },
  {
    title: "مالکیت خروجی‌ها",
    paragraphs: [
      "پس از تسویه کامل، حق استفاده از خروجی‌های نهایی پروژه (فایل‌ها، طراحی‌ها و محتوای تولیدی) به کارفرما منتقل می‌شود؛ مگر جزئیات دیگری در توافق‌نامه پروژه مشخص شده باشد.",
    ],
  },
  {
    title: "پشتیبانی پس از تحویل",
    paragraphs: [
      "شرایط پشتیبانی و دوره رفع اشکال پس از تحویل، برای هر پروژه جداگانه تعیین و مکتوب می‌شود تا انتظارات دو طرف روشن باشد.",
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="شرایط و قوانین"
        title="شرایط استفاده و همکاری"
        description="چارچوب کلی استفاده از وب‌سایت و نحوه شکل‌گیری همکاری، از برآورد تا تحویل و پشتیبانی."
      />
      <section className="py-10 md:py-14">
        <Container className="max-w-3xl">
          <div className="rounded-xl border border-warning/30 bg-warning-soft/40 p-4 text-sm leading-7 text-foreground">
            این متن نسخه نمونه است و پیش از بهره‌برداری رسمی وب‌سایت، با نسخه
            نهایی جایگزین می‌شود.
          </div>
          <div className="mt-8 flex flex-col gap-8">
            {sections.map((section) => (
              <div key={section.title}>
                <h2 className="text-lg font-bold text-foreground">
                  {section.title}
                </h2>
                <div className="mt-3 flex flex-col gap-3">
                  {section.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="text-sm leading-8 text-secondary-foreground"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
