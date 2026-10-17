import Link from "next/link";
import {
  ArrowLeft,
  ClipboardList,
  Handshake,
  Lightbulb,
  Wrench,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/data/site-config";
import { toPersianDigits } from "@/lib/format";

const journeySteps = [
  {
    icon: Lightbulb,
    title: "نیاز خود را می‌گویید",
    description: "لازم نیست راهکار دقیق را بدانید؛ فقط وضعیت فعلی را توضیح دهید.",
  },
  {
    icon: ClipboardList,
    title: "نیاز بررسی می‌شود",
    description: "هدف، اولویت و بودجه شما بررسی و راهکار متناسب پیشنهاد می‌شود.",
  },
  {
    icon: Handshake,
    title: "دامنه کار مشخص می‌شود",
    description: "پیش از شروع، هزینه، زمان‌بندی و اقلام تحویلی روشن می‌شود.",
  },
  {
    icon: Wrench,
    title: "اجرا و تحویل هماهنگ",
    description: "همه بخش‌ها با یک نقطه ارتباط پیش می‌روند و تحویل می‌شوند.",
  },
];

export function HomeHero() {
  return (
    <section className="border-b border-border bg-white">
      <Container className="grid items-center gap-12 py-12 md:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div>
          <p className="inline-flex items-center rounded-full bg-primary-soft px-3.5 py-1.5 text-xs font-semibold text-primary">
            تحلیل نیاز، راهکار و اجرا در یک مسیر واحد
          </p>
          <h1 className="mt-5 text-3xl font-extrabold leading-tight text-foreground sm:text-4xl lg:text-[2.75rem] lg:leading-[1.25]">
            {siteConfig.tagline}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-8 text-secondary-foreground md:text-lg md:leading-9">
            {siteConfig.supportingTagline} — خدمات طراحی، چاپ، وب و سیستم‌های
            کسب‌وکار، بدون نیاز به هماهنگی با چند تأمین‌کننده جدا.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink href="/services" size="lg">
              مشاهده خدمات
              <ArrowLeft className="size-4.5" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/consultation" variant="secondary" size="lg">
              شرح نیاز کسب‌وکار
            </ButtonLink>
          </div>
          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-border pt-6">
            <div>
              <dt className="text-xs text-secondary-foreground">حوزه خدمت</dt>
              <dd className="mt-1 text-xl font-extrabold text-primary">
                {toPersianDigits(4)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-secondary-foreground">خدمت تخصصی</dt>
              <dd className="mt-1 text-xl font-extrabold text-primary">
                {toPersianDigits(30)}+
              </dd>
            </div>
            <div>
              <dt className="text-xs text-secondary-foreground">نقطه ارتباط</dt>
              <dd className="mt-1 text-xl font-extrabold text-primary">یک نفر</dd>
            </div>
          </dl>
        </div>

        <div className="relative">
          <div
            className="absolute -inset-4 -z-10 rounded-[2rem] bg-primary-soft/70"
            aria-hidden="true"
          />
          <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
            <p className="text-sm font-bold text-foreground">
              مسیر همکاری با پارس نگار
            </p>
            <p className="mt-1 text-xs leading-6 text-secondary-foreground">
              از اولین تماس تا تحویل، چهار مرحله روشن.
            </p>
            <ol className="mt-5 flex flex-col">
              {journeySteps.map((step, index) => {
                const Icon = step.icon;
                const isLast = index === journeySteps.length - 1;
                return (
                  <li key={step.title} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span
                        className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-primary-soft text-primary"
                        aria-hidden="true"
                      >
                        <Icon className="size-5" />
                      </span>
                      {!isLast ? (
                        <span className="my-1 w-px flex-1 bg-border" aria-hidden="true" />
                      ) : null}
                    </div>
                    <div className={isLast ? "pb-0" : "pb-5"}>
                      <p className="text-sm font-bold text-foreground">
                        {step.title}
                      </p>
                      <p className="mt-1 text-xs leading-6 text-secondary-foreground">
                        {step.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <Link
              href="/process"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              مشاهده فرایند کامل همکاری
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
