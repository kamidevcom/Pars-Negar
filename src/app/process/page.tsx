import { FAQAccordion } from "@/components/faq/faq-accordion";
import { PageHero } from "@/components/pages/page-hero";
import { CTASection } from "@/components/ui/cta-section";
import { Container } from "@/components/ui/container";
import { ProcessTimeline } from "@/components/ui/process-timeline";
import { SectionHeading } from "@/components/ui/section-heading";
import { getFaqs, getProcessSteps } from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { toPersianDigits } from "@/lib/format";

export const metadata = createPageMetadata({
  title: "فرایند همکاری",
  description:
    "فرایند هفت‌مرحله‌ای همکاری با پارس نگار: از ثبت درخواست و نیازسنجی تا طراحی، تولید، تحویل و پیگیری پس از پروژه.",
  path: "/process",
});

export default async function ProcessPage() {
  const [processSteps, faqs] = await Promise.all([getProcessSteps(), getFaqs()]);

  const processFaqs = faqs.filter(
    (faq) => faq.category === "process-timeline" || faq.category === "support-followup",
  );

  return (
    <>
      <PageHero
        imageSrc="/images/covers/pages/process.webp"
        eyebrow="فرایند همکاری"
        title="مسیر روشن از اولین تماس تا پیگیری پس از تحویل"
        description={`همکاری با پارس نگار ${toPersianDigits(processSteps.length)} مرحله مشخص دارد. در هر مرحله می‌دانید چه اتفاقی می‌افتد، چه چیزی تحویل می‌گیرید و نقش شما چیست.`}
      />

      <section className="py-10 md:py-14">
        <Container>
          <ProcessTimeline steps={processSteps} variant="detailed" />
        </Container>
      </section>

      <section className="border-y border-border bg-white py-10 md:py-14">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <SectionHeading
            eyebrow="پرسش‌های متداول"
            title="سؤال‌های رایج درباره فرایند و پشتیبانی"
            description="اگر پاسخ سؤال خود را پیدا نکردید، از فرم مشاوره یا صفحه تماس استفاده کنید."
            action={{ label: "همه پرسش‌ها", href: "/faq" }}
          />
          <FAQAccordion items={processFaqs} />
        </Container>
      </section>

      <CTASection
        title="قدم اول فقط یک توضیح کوتاه از نیاز شماست"
        description="بدون تعهد و بدون هزینه، نیاز خود را ثبت کنید تا مسیر پیشنهادی دریافت کنید."
        primaryAction={{ label: "ثبت درخواست پروژه", href: "/request" }}
        secondaryAction={{ label: "درخواست مشاوره", href: "/consultation" }}
        note="زمان پاسخ‌گویی اولیه و تکمیل اطلاعات در مرحله نیازسنجی مشخص می‌شود."
      />
    </>
  );
}
