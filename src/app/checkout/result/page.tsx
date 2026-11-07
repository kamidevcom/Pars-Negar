import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { PageHero } from "@/components/pages/page-hero";
import { DetailSkeleton } from "@/components/pages/skeletons";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { formatPersianNumber } from "@/lib/format";
import { createPageMetadata } from "@/lib/metadata";

export const instant = false;

export const metadata = createPageMetadata({
  title: "نتیجه پرداخت",
  description: "نتیجه نهایی پرداخت سفارش.",
  path: "/checkout/result",
  robots: { index: false, follow: false },
});

function readParam(
  value: string | string[] | undefined,
): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default function CheckoutResultPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<Container className="py-10"><DetailSkeleton /></Container>}>
      <CheckoutResultBody searchParams={props.searchParams} />
    </Suspense>
  );
}

async function CheckoutResultBody({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const status = readParam(params.status);
  const order = readParam(params.order);
  const amount = Number(readParam(params.amount) || 0);
  const ref = readParam(params.ref);
  const message = readParam(params.message);
  const paid = status === "paid";

  return (
    <>
      <PageHero
        eyebrow="پرداخت"
        title={paid ? "پرداخت موفق بود" : "پرداخت انجام نشد"}
        description={
          paid
            ? "سفارش شما ثبت و مبلغ آن تأیید شد."
            : message || "پرداخت تأیید نشد. می‌توانید دوباره تلاش کنید."
        }
        breadcrumbPath="/checkout/result"
      />
      <section className="py-10 md:py-14">
        <Container size="narrow">
          <div className="rounded-2xl border border-border bg-white p-6 shadow-card sm:p-8">
            <div className="flex items-start gap-3">
              {paid ? (
                <CheckCircle2 className="mt-0.5 size-7 text-emerald-600" aria-hidden />
              ) : (
                <XCircle className="mt-0.5 size-7 text-rose-600" aria-hidden />
              )}
              <div className="space-y-2 text-sm">
                {order ? (
                  <p>
                    شماره سفارش:{" "}
                    <strong>#{formatPersianNumber(Number(order))}</strong>
                  </p>
                ) : null}
                {amount > 0 ? (
                  <p>
                    مبلغ: <strong>{formatPersianNumber(amount)} تومان</strong>
                  </p>
                ) : null}
                {ref ? (
                  <p>
                    کد پیگیری: <strong dir="ltr">{ref}</strong>
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              {paid ? (
                <ButtonLink href="/">بازگشت به صفحه اصلی</ButtonLink>
              ) : (
                <>
                  <ButtonLink href="/test/checkout">تلاش دوباره (تست)</ButtonLink>
                  <ButtonLink href="/" variant="secondary">
                    صفحه اصلی
                  </ButtonLink>
                </>
              )}
            </div>

            <p className="mt-6 text-xs text-muted-foreground">
              در حالت فعلی درگاه آزمایشی فعال است. پس از اتصال زرین‌پال، همین صفحه نتیجه واقعی را نشان می‌دهد.
            </p>
            <p className="mt-2 text-sm">
              <Link href="/request" className="text-primary underline-offset-2 hover:underline">
                یا درخواست پروژه بدون پرداخت
              </Link>
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
