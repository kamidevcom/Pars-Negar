import Link from "next/link";
import { Lightbulb, MessagesSquare, Search, Sparkles } from "lucide-react";
import { ConsultationForm } from "@/components/forms/consultation-form";
import { PageHero } from "@/components/pages/page-hero";
import { Container } from "@/components/ui/container";
import { ProcessTimeline } from "@/components/ui/process-timeline";
import { SectionHeading } from "@/components/ui/section-heading";
import { getIndustries, getProcessSteps } from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { toPersianDigits } from "@/lib/format";

export const metadata = createPageMetadata({
  title: "درخواست مشاوره اولیه",
  description:
    "اگر نمی‌دانید از کجا شروع کنید، وضعیت فعلی کسب‌وکار خود را ثبت کنید؛ مسیر پیشنهادی و مرحله اول مشخص می‌شود.",
  path: "/consultation",
});

const expectations = [
  {
    icon: Search,
    title: "بررسی وضعیت فعلی",
    description:
      "وضعیت برند، حضور آنلاین و فرایندهای کاری شما مرور می‌شود تا دغدغه اصلی مشخص شود.",
  },
  {
    icon: Lightbulb,
    title: "پیشنهاد مسیر",
    description:
      "ترکیبی از خدمات — یا حتی فقط یک قدم کوچک — پیشنهاد می‌شود؛ نه بیشتر از نیاز شما.",
  },
  {
    icon: MessagesSquare,
    title: "پاسخ به پرسش‌ها",
    description:
      "درباره هزینه، زمان‌بندی و انتظارات پروژه شفاف صحبت می‌شود تا تصمیم آگاهانه بگیرید.",
  },
];

export default async function ConsultationPage() {
  const [industries, processSteps] = await Promise.all([
    getIndustries(),
    getProcessSteps(),
  ]);

  const businessTypes = [
    ...industries.map((industry) => industry.title),
    "سایر",
  ];

  return (
    <>
      <PageHero
        eyebrow="مشاوره اولیه"
        title="از کجا شروع کنم؟"
        description="لازم نیست بدانید چه خدمتی می‌خواهید. وضعیت فعلی کسب‌وکار خود را توضیح دهید؛ بررسی می‌کنیم و می‌گوییم از کجا شروع کنید — حتی اگر پیشنهاد ما «فعلاً هیچ» باشد."
      />

      <section className="py-10 md:py-14">
        <Container className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
          <div>
            <SectionHeading
              eyebrow="فرم مشاوره"
              title="وضعیت فعلی خود را توضیح دهید"
              description="این فرم کوتاه‌تر از فرم درخواست پروژه است؛ فقط چند فیلد ضروری دارد."
            />
            <div className="mt-6 rounded-xl border border-border bg-white p-6 shadow-card sm:p-8">
              <ConsultationForm businessTypes={businessTypes} />
            </div>
          </div>

          <aside className="flex flex-col gap-6">
            <div className="rounded-xl border border-border bg-white p-6 shadow-card">
              <h2 className="text-base font-bold text-foreground">
                از مشاوره چه انتظاری داشته باشیم؟
              </h2>
              <ul className="mt-4 flex flex-col gap-5">
                {expectations.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.title} className="flex items-start gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                        <Icon className="size-4.5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs leading-6 text-secondary-foreground">
                          {item.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-5 rounded-lg bg-muted/70 p-4 text-xs leading-6 text-secondary-foreground">
                مشاوره اولیه برای شناخت نیاز و انتخاب مسیر است. اگر از قبل
                جزئیات پروژه مشخص است،{" "}
                <Link
                  href="/request"
                  className="font-semibold text-primary hover:underline"
                >
                  فرم ثبت درخواست پروژه
                </Link>{" "}
                مناسب‌تر است.
              </p>
            </div>

            <div className="rounded-xl bg-primary p-6 text-white">
              <p className="flex items-center gap-2 text-sm font-bold">
                <Sparkles className="size-4" aria-hidden="true" />
                نکته
              </p>
              <p className="mt-2 text-xs leading-6 text-white/80">
                هرچه وضعیت فعلی را ساده‌تر و واقعی‌تر بنویسید — حتی اگر مشکل
                به‌نظر کوچک باشد — پیشنهاد دقیق‌تر خواهد بود.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-white p-6 shadow-card">
              <h2 className="text-base font-bold text-foreground">
                مسیر بعدی چگونه است؟
              </h2>
              <p className="mt-2 text-xs leading-6 text-secondary-foreground">
                پس از مشاوره، فرایند همکاری {toPersianDigits(processSteps.length)}{" "}
                مرحله دارد: نیازسنجی، پیشنهاد راهکار، تعیین دامنه و اجرا.
              </p>
              <Link
                href="/process"
                className="mt-3 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                مشاهده فرایند همکاری
              </Link>
            </div>
          </aside>
        </Container>
      </section>

      <section className="border-t border-border bg-white py-10 md:py-14">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <SectionHeading
            eyebrow="مراحل بعدی"
            title="بعد از مشاوره چه اتفاقی می‌افتد؟"
            description="مشاوره، اولین مرحله از یک مسیر روشن است؛ ادامه مسیر بسته به تصمیم شما پیش می‌رود."
            action={{ label: "جزئیات کامل فرایند", href: "/process" }}
          />
          <ProcessTimeline steps={processSteps.slice(0, 4)} />
        </Container>
      </section>
    </>
  );
}
