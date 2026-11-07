import { Suspense } from "react";
import { notFound } from "next/navigation";
import { MockPayPanel } from "@/components/checkout/mock-pay-panel";
import { PageHero } from "@/components/pages/page-hero";
import { DetailSkeleton } from "@/components/pages/skeletons";
import { Container } from "@/components/ui/container";
import { getMockPaymentIntent } from "@/lib/server/payments/checkout";
import { isMockCheckoutEnabled } from "@/lib/server/payments/provider";
import { createPageMetadata } from "@/lib/metadata";

export const instant = false;

export const metadata = createPageMetadata({
  title: "درگاه آزمایشی",
  description: "شبیه‌ساز پرداخت برای تست جریان خرید.",
  path: "/test/pay",
  robots: { index: false, follow: false },
});

export default function TestPayPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<Container className="py-10"><DetailSkeleton /></Container>}>
      <TestPayBody searchParams={props.searchParams} />
    </Suspense>
  );
}

async function TestPayBody({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!isMockCheckoutEnabled()) notFound();

  const params = await searchParams;
  const authorityRaw = params.authority;
  const authority = Array.isArray(authorityRaw) ? authorityRaw[0] : authorityRaw;
  if (!authority) notFound();

  const intent = await getMockPaymentIntent(authority);
  if (!intent) notFound();

  const expired = new Date(String(intent.expiresAt)).getTime() < Date.now();
  const alreadyPaid = String(intent.status) === "paid";

  return (
    <>
      <PageHero
        eyebrow="شبیه‌ساز زرین‌پال"
        title="پرداخت آزمایشی"
        description="یکی از نتایج زیر را انتخاب کنید تا مسیر بازگشت و تأیید پرداخت مثل درگاه واقعی اجرا شود."
        breadcrumbPath="/test/pay"
      />
      <section className="py-10 md:py-14">
        <Container size="narrow">
          <MockPayPanel
            authority={String(intent.authority)}
            amount={Number(intent.amount)}
            orderNumber={Number(intent.orderNumber)}
            serviceTitle={String(intent.serviceTitle)}
            customerName={String(intent.customerName)}
            expired={expired}
            alreadyPaid={alreadyPaid}
          />
        </Container>
      </section>
    </>
  );
}
