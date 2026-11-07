import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { formatPersianNumber } from "@/lib/format";

interface MockPayPanelProps {
  authority: string;
  amount: number;
  orderNumber: number;
  serviceTitle: string;
  customerName: string;
  expired: boolean;
  alreadyPaid: boolean;
}

export function MockPayPanel({
  authority,
  amount,
  orderNumber,
  serviceTitle,
  customerName,
  expired,
  alreadyPaid,
}: MockPayPanelProps) {
  const successHref = `/checkout/callback?Authority=${encodeURIComponent(authority)}&Status=OK`;
  const failHref = `/checkout/callback?Authority=${encodeURIComponent(authority)}&Status=NOK`;

  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-card sm:p-8">
      <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        این صفحه فقط شبیه‌ساز زرین‌پال است و پول واقعی جابه‌جا نمی‌شود.
      </div>

      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">شماره سفارش</dt>
          <dd className="mt-1 font-bold">#{formatPersianNumber(orderNumber)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">مبلغ</dt>
          <dd className="mt-1 font-bold">{formatPersianNumber(amount)} تومان</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">خدمت</dt>
          <dd className="mt-1 font-semibold">{serviceTitle}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">پرداخت‌کننده</dt>
          <dd className="mt-1 font-semibold">{customerName}</dd>
        </div>
      </dl>

      {alreadyPaid ? (
        <div className="mt-6 space-y-4">
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            این نشست قبلاً پرداخت شده است.
          </p>
          <ButtonLink href={`/checkout/result?status=paid&order=${orderNumber}&amount=${amount}`}>
            مشاهده نتیجه
          </ButtonLink>
        </div>
      ) : expired ? (
        <div className="mt-6 space-y-4">
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            مهلت این پرداخت آزمایشی تمام شده است. از نو شروع کنید.
          </p>
          <ButtonLink href="/test/checkout" variant="secondary">
            بازگشت به فرم تست
          </ButtonLink>
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={successHref} className="flex-1">
            پرداخت موفق
          </ButtonLink>
          <ButtonLink href={failHref} variant="secondary" className="flex-1">
            پرداخت ناموفق / انصراف
          </ButtonLink>
        </div>
      )}

      <p className="mt-6 text-xs text-muted-foreground">
        Authority: <span dir="ltr">{authority}</span>
      </p>
      <p className="mt-4 text-sm">
        <Link href="/test/checkout" className="text-primary underline-offset-2 hover:underline">
          شروع خرید تستی جدید
        </Link>
      </p>
    </div>
  );
}
