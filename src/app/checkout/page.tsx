import Link from "next/link";
import { Suspense } from "react";
import { WebsiteCheckoutForm } from "@/components/checkout/website-checkout-form";
import { PageHero } from "@/components/pages/page-hero";
import { DetailSkeleton } from "@/components/pages/skeletons";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { buildCartQuote } from "@/lib/cart-pricing";
import { isOnlineCheckoutEnabled } from "@/lib/checkout-flags";
import { getServicesBySlugs } from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { readStringParam } from "@/lib/search-params";

export const instant = false;

export const metadata = createPageMetadata({
  title: "تکمیل خرید و پرداخت",
  description: "خدمات انتخاب‌شده را نهایی کنید و به درگاه پرداخت بروید.",
  path: "/checkout",
  robots: { index: false, follow: false },
});

function parseSlugs(value: string | undefined) {
  if (!value) return [];
  return [...new Set(value.split(",").map((slug) => slug.trim()).filter(Boolean))].slice(0, 20);
}

function buildRequestHref(serviceSlugs: string[], packageSlugs: string[]) {
  const requestParams = new URLSearchParams();
  if (serviceSlugs.length) requestParams.set("services", serviceSlugs.join(","));
  if (packageSlugs.length) requestParams.set("packages", packageSlugs.join(","));
  const query = requestParams.toString();
  return query ? `/request?${query}` : "/request";
}

export default function CheckoutPage(props: PageProps<"/checkout">) {
  const checkoutEnabled = isOnlineCheckoutEnabled();

  return (
    <>
      <PageHero
        eyebrow={checkoutEnabled ? "خرید آنلاین" : "ثبت سفارش"}
        title={checkoutEnabled ? "تکمیل خرید" : "پرداخت آنلاین موقتاً غیرفعال است"}
        description={
          checkoutEnabled
            ? "مبلغ از کاتالوگ محاسبه می‌شود. پس از وارد کردن مشخصات، به درگاه پرداخت منتقل می‌شوید."
            : "درگاه پرداخت هنوز وصل نشده است. سفارش را از مسیر ثبت درخواست ادامه دهید."
        }
        breadcrumbPath="/checkout"
      />
      <section className="py-10 md:py-14">
        <Container>
          <Suspense fallback={<DetailSkeleton />}>
            <CheckoutLoader searchParams={props.searchParams} />
          </Suspense>
        </Container>
      </section>
    </>
  );
}

async function CheckoutLoader({
  searchParams,
}: Pick<PageProps<"/checkout">, "searchParams">) {
  const params = await searchParams;
  const serviceSlugs = parseSlugs(readStringParam(params.services));
  const packageSlugs = parseSlugs(readStringParam(params.packages));
  const requestHref = buildRequestHref(serviceSlugs, packageSlugs);

  if (!isOnlineCheckoutEnabled()) {
    return (
      <EmptyCheckout
        title="خرید آنلاین فعلاً فعال نیست"
        description="می‌توانید همان خدمات انتخاب‌شده را از مسیر ثبت درخواست سفارش ارسال کنید تا پیگیری شود."
        requestHref={requestHref}
      />
    );
  }

  if (!serviceSlugs.length) {
    return (
      <EmptyCheckout
        title="سبدی برای پرداخت نیست"
        description="ابتدا از صفحات خدمات، موارد دارای قیمت را به سبد اضافه کنید و دوباره به خرید برگردید."
      />
    );
  }

  const services = await getServicesBySlugs(serviceSlugs);
  const quote = buildCartQuote(services);

  if (!quote.lines.length) {
    return (
      <EmptyCheckout
        title="این خدمات فعلاً پرداخت آنلاین ندارند"
        description="خدمات استعلامی یا بدون قیمت ثابت از مسیر درخواست پروژه پیگیری می‌شوند."
        requestHref={requestHref}
      />
    );
  }

  return (
    <WebsiteCheckoutForm
      lines={quote.lines}
      payableTotal={quote.payableTotal}
      serviceSlugs={quote.lines.map((line) => line.slug)}
      packageSlugs={packageSlugs}
    />
  );
}

function EmptyCheckout({
  title,
  description,
  requestHref,
}: {
  title: string;
  description: string;
  requestHref?: string;
}) {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-border bg-white p-8 text-center shadow-card">
      <h2 className="text-lg font-bold text-foreground">{title}</h2>
      <p className="mt-3 text-sm leading-7 text-muted-foreground">{description}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/services">مشاهده خدمات</ButtonLink>
        {requestHref ? (
          <ButtonLink href={requestHref} variant="secondary">
            ثبت درخواست
          </ButtonLink>
        ) : (
          <ButtonLink href="/request" variant="secondary">
            ثبت درخواست
          </ButtonLink>
        )}
      </div>
      <p className="mt-4 text-sm">
        <Link href="/" className="text-primary underline-offset-2 hover:underline">
          بازگشت به صفحه اصلی
        </Link>
      </p>
    </div>
  );
}
