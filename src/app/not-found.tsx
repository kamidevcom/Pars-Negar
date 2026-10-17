import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { mainNav } from "@/data/site-config";

export default function NotFound() {
  return (
    <section className="py-16 md:py-24">
      <Container className="max-w-2xl text-center">
        <span
          className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary"
          aria-hidden="true"
        >
          <Compass className="size-8" />
        </span>
        <p className="mt-6 text-sm font-semibold text-accent">خطای ۴۰۴</p>
        <h1 className="mt-2 text-2xl font-extrabold leading-snug text-foreground md:text-4xl">
          صفحه‌ای که دنبالش بودید پیدا نشد
        </h1>
        <p className="mt-4 text-base leading-8 text-secondary-foreground">
          ممکن است نشانی تغییر کرده باشد یا صفحه حذف شده باشد. از مسیرهای زیر
          می‌توانید ادامه دهید یا عبارت مورد نظر را جست‌وجو کنید.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <ButtonLink href="/">
            بازگشت به صفحه اصلی
            <ArrowLeft className="size-4" aria-hidden="true" />
          </ButtonLink>
          <ButtonLink href="/search" variant="secondary">
            جست‌وجو در سایت
          </ButtonLink>
        </div>
        <div className="mt-10 border-t border-border pt-6">
          <p className="text-xs font-semibold text-secondary-foreground">
            مسیرهای پرکاربرد:
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-2">
            {mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
