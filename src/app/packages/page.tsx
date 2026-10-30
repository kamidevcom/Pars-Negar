import Link from "next/link";
import { PackageCard } from "@/components/packages/package-card";
import { PageHero } from "@/components/pages/page-hero";
import { CTASection } from "@/components/ui/cta-section";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getPackages } from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { toPersianDigits } from "@/lib/format";

export const metadata = createPageMetadata({
  title: "بسته‌های خدمت",
  description:
    "بسته‌های آماده پارس نگار بر اساس نیاز کسب‌وکارها: شروع کسب‌وکار، حضور حرفه‌ای، معرفی و تبلیغات، حضور آنلاین، سفارش و مدیریت، و پروژه اختصاصی.",
  path: "/packages",
});

const guidance = [
  {
    title: "اگر تازه شروع کرده‌اید",
    description:
      "بسته «شروع کسب‌وکار» پایه‌های هویت و اقلام ضروری را کنار هم می‌چیند تا از ابتدا یکدست دیده شوید.",
    href: "/packages/business-start",
  },
  {
    title: "اگر سایت ندارید یا سایت‌تان قدیمی است",
    description:
      "بسته «حضور آنلاین» وب‌سایت، محتوا و زیرساخت را یکجا پوشش می‌دهد.",
    href: "/packages/online-presence",
  },
  {
    title: "اگر سفارش‌ها از کنترل خارج شده‌اند",
    description:
      "بسته «سفارش و مدیریت» فرم، پیگیری و گزارش‌گیری را در یک سیستم ساده جمع می‌کند.",
    href: "/packages/order-and-management",
  },
];

export default async function PackagesPage() {
  const packages = await getPackages();

  return (
    <>
      <PageHero
        imageSrc="/images/covers/pages/packages.webp"
        eyebrow="بسته‌های خدمت"
        title="بسته‌هایی بر اساس نیاز، نه فهرست خدمات"
        description="هر بسته ترکیبی از خدمات مرتبط است که با هم یک هدف مشخص را پوشش می‌دهند. اگر نیاز شما با هیچ بسته‌ای کامل جور نمی‌شود، پروژه اختصاصی پیشنهاد می‌شود."
        meta={
          <p className="text-sm text-secondary-foreground">
            {toPersianDigits(packages.length)} بسته آماده + امکان پروژه اختصاصی
            — قیمت هر بسته پس از بررسی دامنه کار اعلام می‌شود.
          </p>
        }
      />

      <section className="py-10 md:py-14">
        <Container>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        </Container>
      </section>

      <section className="border-y border-border bg-white py-10 md:py-14">
        <Container>
          <SectionHeading
            eyebrow="انتخاب سریع"
            title="از کدام بسته شروع کنم؟"
            description="اگر شک دارید، این سه موقعیت رایج معمولاً انتخاب را ساده می‌کند."
          />
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {guidance.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-border bg-muted/40 p-5"
              >
                <h3 className="text-base font-bold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-7 text-secondary-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm leading-7 text-secondary-foreground">
            هنوز مطمئن نیستید؟{" "}
            <Link
              href="/consultation"
              className="font-semibold text-primary underline-offset-4 hover:underline"
            >
              نیاز خود را در فرم مشاوره ثبت کنید
            </Link>{" "}
            تا بر اساس وضعیت فعلی، بسته یا ترکیب مناسب پیشنهاد شود.
          </p>
        </Container>
      </section>

      <CTASection
        title="بسته مورد نظر را پیدا نکردید؟"
        description="بسیاری از پروژه‌ها ترکیبی از چند بسته یا خدمت هستند. نیاز خود را توضیح دهید تا پیشنهاد اختصاصی دریافت کنید."
        primaryAction={{ label: "ثبت درخواست پروژه", href: "/request" }}
        secondaryAction={{ label: "مشاهده همه خدمات", href: "/services" }}
      />
    </>
  );
}
