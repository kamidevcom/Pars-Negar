import { PageHero } from "@/components/pages/page-hero";
import { Container } from "@/components/ui/container";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "حریم خصوصی",
  description:
    "نحوه برخورد پارس نگار با اطلاعاتی که از طریق فرم‌های وب‌سایت ثبت می‌کنید و حقوق شما در این رابطه.",
  path: "/privacy",
});

const sections = [
  {
    title: "کلیات",
    paragraphs: [
      "این صفحه توضیح می‌دهد که اطلاعات ارسال‌شده از طریق فرم‌های وب‌سایت پارس نگار چگونه دریافت، استفاده و نگهداری می‌شود. این متن به‌صورت نمونه تهیه شده و پیش از راه‌اندازی رسمی، با نسخه حقوقی نهایی جایگزین می‌شود.",
      "استفاده از فرم‌های این وب‌سایت به معنای آگاهی از مفاد این صفحه است. در صورت نیاز به اطلاعات بیشتر، از طریق صفحه تماس با ما در ارتباط باشید.",
    ],
  },
  {
    title: "چه اطلاعاتی جمع‌آوری می‌شود؟",
    paragraphs: [
      "اطلاعاتی که خودتان در فرم‌ها وارد می‌کنید — مانند نام، شماره تماس یا ایمیل، نام کسب‌وکار و توضیح نیاز — دریافت می‌شود. هیچ اطلاعات اضافی از جمله اطلاعات پرداخت جمع‌آوری نمی‌شود.",
      "این وب‌سایت در نسخه نمایشی، داده‌ها را روی سرور ذخیره نمی‌کند و ارسال فرم‌ها صرفاً برای نمایش تجربه کاربری است.",
    ],
  },
  {
    title: "نحوه استفاده از اطلاعات",
    paragraphs: [
      "اطلاعات ثبت‌شده برای بررسی درخواست، هماهنگی جلسه یا ارائه پیشنهاد استفاده می‌شود. اطلاعات شما برای هیچ هدف دیگری به‌کار نمی‌رود و در اختیار اشخاص ثالث قرار نمی‌گیرد.",
    ],
  },
  {
    title: "نگهداری و حذف اطلاعات",
    paragraphs: [
      "در نسخه رسمی، برنامه نگهداری اطلاعات پیش از جمع‌آوری مشخص می‌شود. اگر می‌خواهید اطلاعات ثبت‌شده شما حذف شود، درخواست خود را از طریق صفحه تماس مطرح کنید.",
    ],
  },
  {
    title: "تغییرات این سیاست",
    paragraphs: [
      "در صورت تغییر رویه‌ها، این صفحه به‌روزرسانی می‌شود. توصیه می‌شود پیش از ارسال درخواست، نسخه جاری را یک‌بار مرور کنید.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="حریم خصوصی"
        title="سیاست حفظ حریم خصوصی"
        description="چکیده‌ای از نحوه برخورد با اطلاعاتی که در فرم‌های این وب‌سایت ثبت می‌کنید."
      />
      <section className="py-10 md:py-14">
        <Container className="max-w-3xl">
          <div className="rounded-xl border border-warning/30 bg-warning-soft/40 p-4 text-sm leading-7 text-foreground">
            این متن نسخه نمونه است و پیش از بهره‌برداری رسمی وب‌سایت، با متن
            حقوقی نهایی جایگزین می‌شود.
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
