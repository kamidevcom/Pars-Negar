import { notFound } from "next/navigation";
import { TestCheckoutForm } from "@/components/checkout/test-checkout-form";
import { PageHero } from "@/components/pages/page-hero";
import { Container } from "@/components/ui/container";
import { isMockCheckoutEnabled } from "@/lib/server/payments/provider";
import { createPageMetadata } from "@/lib/metadata";

export const instant = false;

export const metadata = createPageMetadata({
  title: "تست خرید",
  description: "صفحه آزمایشی برای بررسی جریان خرید تا مرحله پرداخت.",
  path: "/test/checkout",
  robots: { index: false, follow: false },
});

export default function TestCheckoutPage() {
  if (!isMockCheckoutEnabled()) notFound();

  return (
    <>
      <PageHero
        eyebrow="محیط آزمایشی"
        title="تست جریان خرید وب‌سایت"
        description="سفارش و نشست پرداخت ساخته می‌شود و به شبیه‌ساز درگاه می‌روید. پول واقعی دریافت نمی‌شود."
        breadcrumbPath="/test/checkout"
      />
      <section className="py-10 md:py-14">
        <Container size="narrow">
          <div className="rounded-2xl border border-border bg-white p-6 shadow-card sm:p-8">
            <TestCheckoutForm />
          </div>
        </Container>
      </section>
    </>
  );
}
