"use client";

import { useEffect } from "react";
import { RotateCcw, TriangleAlert } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="py-16 md:py-24">
      <Container className="max-w-2xl text-center">
        <span
          className="mx-auto flex size-16 items-center justify-center rounded-full bg-danger-soft text-danger"
          aria-hidden="true"
        >
          <TriangleAlert className="size-8" />
        </span>
        <h1 className="mt-6 text-2xl font-extrabold leading-snug text-foreground md:text-4xl">
          مشکلی پیش آمد
        </h1>
        <p className="mt-4 text-base leading-8 text-secondary-foreground">
          بارگذاری این بخش با خطا مواجه شد. می‌توانید یک‌بار دیگر تلاش کنید؛
          اگر مشکل ادامه داشت، از طریق صفحه تماس اطلاع دهید.
        </p>
        {error.digest ? (
          <p className="mt-3 text-xs text-secondary-foreground/80">
            کد خطا برای پیگیری: <span dir="ltr">{error.digest}</span>
          </p>
        ) : null}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button onClick={reset}>
            <RotateCcw className="size-4" aria-hidden="true" />
            تلاش مجدد
          </Button>
          <ButtonLink href="/" variant="secondary">
            بازگشت به صفحه اصلی
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
