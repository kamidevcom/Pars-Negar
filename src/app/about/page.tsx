import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CategoryCard } from "@/components/services/category-card";
import { PageHero } from "@/components/pages/page-hero";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ProcessTimeline } from "@/components/ui/process-timeline";
import { SectionHeading } from "@/components/ui/section-heading";
import { brandValues, siteConfig } from "@/data/site-config";
import { getCategories, getProcessSteps } from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { toPersianDigits } from "@/lib/format";

export const metadata = createPageMetadata({
  title: "درباره ما",
  description:
    "پارس نگار در مشهد خدمات طراحی لوگو، هویت بصری، چاپ، وب‌سایت و سیستم‌های کسب‌وکار را با یک نقطه ارتباط و فرایند منظم ارائه می‌کند.",
  path: "/about",
});

export default async function AboutPage() {
  const [categories, processSteps] = await Promise.all([
    getCategories(),
    getProcessSteps(),
  ]);

  return (
    <>
      <PageHero
        imageSrc="/images/covers/pages/about.webp"
        eyebrow="درباره پارس نگار"
        title="یک تیم، یک مسیر، برای همه نیازهای برند و کسب‌وکار شما"
        description="پارس نگار برای این ساخته شده که کسب‌وکارها به‌جای هماهنگی با چند تأمین‌کننده جدا، نیازهای طراحی، چاپ، وب و سیستم‌های کاری خود را در یک مسیر منظم پیش ببرند."
        actions={
          <>
            <ButtonLink href="/consultation">شروع گفت‌وگو درباره نیاز</ButtonLink>
            <ButtonLink href="/contact" variant="secondary">
              راه‌های تماس
            </ButtonLink>
          </>
        }
      />

      <section className="py-10 md:py-14">
        <Container className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
          <div className="flex flex-col gap-4">
            <SectionHeading
              as="h2"
              eyebrow="رویکرد ما"
              title="از نیاز واقعی شروع می‌کنیم، نه از فهرست خدمات"
            />
            <p className="text-base leading-9 text-secondary-foreground">
              تجربه رایج کسب‌وکارها این است: لوگو از یک جا، کارت ویزیت از جای
              دیگر، سایت از جای سوم. نتیجه، هویت پراکنده و فرایندهای ناهماهنگ
              است. رویکرد پارس نگار این است که ابتدا وضعیت کسب‌وکار شما بررسی
              شود و سپس خدمات متناسب — به‌صورت منفرد، بسته یا پروژه — پیشنهاد
              شود.
            </p>
            <p className="text-base leading-9 text-secondary-foreground">
              این رویکرد سه پیامد دارد: خروجی‌های منسجم، قیمت‌گذاری شفاف‌تر و
              مسئولیت‌پذیری واحد. در تمام مراحل، یک نقطه ارتباط پاسخ‌گوی شماست
              و لازم نیست پیگیری هر بخش را به عهده بگیرید.
            </p>
            <p className="text-base leading-9 text-secondary-foreground">
              {siteConfig.name} چهار حوزه خدمت را پوشش می‌دهد؛ این حوزه‌ها طوری
              کنار هم چیده شده‌اند که از اولین اقلام هویت بصری تا سیستم‌های
              مدیریت سفارش، یک زنجیره کامل بسازند.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-white p-6 shadow-card">
            <h2 className="text-base font-bold text-foreground">
              پارس نگار در یک نگاه
            </h2>
            <dl className="mt-5 flex flex-col gap-5">
              <div>
                <dt className="text-xs text-secondary-foreground">حوزه‌های خدمت</dt>
                <dd className="mt-1 text-sm font-medium leading-7 text-foreground">
                  {categories.map((category) => category.title).join("، ")}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-secondary-foreground">مدل همکاری</dt>
                <dd className="mt-1 text-sm font-medium leading-7 text-foreground">
                  خدمات منفرد، بسته‌های آماده و پروژه اختصاصی
                </dd>
              </div>
              <div>
                <dt className="text-xs text-secondary-foreground">فرایند کار</dt>
                <dd className="mt-1 text-sm font-medium leading-7 text-foreground">
                  {toPersianDigits(processSteps.length)} مرحله مشخص از نیازسنجی
                  تا تحویل و پیگیری
                </dd>
              </div>
            </dl>
            <p className="mt-5 rounded-lg bg-muted/70 p-4 text-xs leading-6 text-secondary-foreground">
              نمونه‌کارهای منتشرشده واقعی هستند؛ برای حفظ حقوق و حریم مشتریان، نام‌ها، اطلاعات شناسایی و بعضی جزئیات تصویری تغییر داده شده‌اند.
            </p>
          </div>
        </Container>
      </section>

      <section className="border-y border-border bg-white py-10 md:py-14">
        <Container>
          <SectionHeading
            eyebrow="ارزش‌های ما"
            title="شش اصلی که در انتخاب‌ها و پیشنهادها به آن پایبندیم"
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {brandValues.map((value) => (
              <div
                key={value.title}
                className="rounded-xl border border-border bg-muted/30 p-5"
              >
                <h3 className="text-base font-bold text-foreground">
                  {value.title}
                </h3>
                <p className="mt-2 text-sm leading-7 text-secondary-foreground">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-10 md:py-14">
        <Container>
          <SectionHeading
            eyebrow="حوزه‌های خدمت"
            title="چهار حوزه‌ای که کنار هم یک راهکار کامل می‌سازند"
            action={{ label: "مشاهده همه خدمات", href: "/services" }}
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        </Container>
      </section>

      <section className="border-y border-border bg-white py-10 md:py-14">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="فرایند همکاری"
              title="چطور کار می‌کنیم"
              description="هر پروژه، بزرگ یا کوچک، از همین مسیر عبور می‌کند؛ دامنه جزئیات بر اساس پروژه تنظیم می‌شود."
              action={{ label: "جزئیات کامل فرایند", href: "/process" }}
            />
            <ButtonLink href="/process" variant="secondary" className="mt-6">
              مشاهده فرایند هفت‌مرحله‌ای
              <ArrowLeft className="size-4" aria-hidden="true" />
            </ButtonLink>
          </div>
          <ProcessTimeline steps={processSteps} />
        </Container>
      </section>

      <section className="border-y border-border bg-white py-10 md:py-14">
        <Container>
          <SectionHeading
            eyebrow="پارس نگار در مشهد"
            title="خدمات طراحی، چاپ و وب برای کسب‌وکارهای مشهد"
            description="دفتر پارس نگار در بلوار معلم مشهد است. جلسات نیازسنجی حضوری یا آنلاین برگزار می‌شود و پروژه‌ها برای کسب‌وکارهای محلی و سراسر ایران قابل اجراست."
          />
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { href: "/services/logo-design", label: "طراحی لوگو" },
              { href: "/services/visual-identity", label: "هویت بصری" },
              { href: "/services/corporate-website", label: "سایت شرکتی" },
              { href: "/services/service-business-website", label: "سایت کسب‌وکار خدماتی" },
              { href: "/services/business-card-print", label: "چاپ کارت ویزیت" },
              { href: "/industries/beauty-salons", label: "طرح سالن‌های زیبایی" },
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm font-semibold text-foreground transition hover:border-primary/30 hover:bg-primary-soft/40"
                >
                  {item.label}
                  <ArrowLeft className="size-4 text-primary" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm leading-7 text-secondary-foreground">
            نشانی: مشهد، بلوار معلم، معلم ۱۹ — مراجعه حضوری با هماهنگی قبلی.{" "}
            <Link href="/contact" className="font-semibold text-primary hover:underline">
              راه‌های تماس
            </Link>
          </p>
        </Container>
      </section>

      <section className="py-10 md:py-14">
        <Container>
          <div className="rounded-2xl bg-primary-soft px-6 py-10 sm:px-10">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl">
                <h2 className="text-xl font-bold text-foreground md:text-2xl">
                  آماده‌اید نیاز خود را مطرح کنید؟
                </h2>
                <p className="mt-3 text-sm leading-7 text-secondary-foreground">
                  در یک جلسه کوتاه، وضعیت فعلی کسب‌وکار شما بررسی و مسیر مناسب
                  پیشنهاد می‌شود — بدون تعهد برای ادامه.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <ButtonLink href="/consultation">درخواست مشاوره</ButtonLink>
                <ButtonLink href="/contact" variant="secondary">
                  تماس با ما
                </ButtonLink>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
