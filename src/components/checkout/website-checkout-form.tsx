"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useServiceCart } from "@/components/services/service-order-cart";
import { Button } from "@/components/ui/button";
import type { CartLineItem } from "@/lib/cart-pricing";
import { formatPersianNumber } from "@/lib/format";

interface WebsiteCheckoutFormProps {
  lines: CartLineItem[];
  payableTotal: number;
  serviceSlugs: string[];
  packageSlugs: string[];
}

export function WebsiteCheckoutForm({
  lines,
  payableTotal,
  serviceSlugs,
  packageSlugs,
}: WebsiteCheckoutFormProps) {
  const cart = useServiceCart();
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/checkout/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          mobile,
          email: email || undefined,
          description: description || undefined,
          serviceSlugs,
        }),
      });
      const result = (await response.json()) as {
        error?: string;
        redirectUrl?: string;
      };
      if (!response.ok || !result.redirectUrl) {
        setError(result.error || "ثبت خرید انجام نشد.");
        return;
      }
      for (const slug of serviceSlugs) {
        cart?.remove("service", slug);
      }
      window.location.assign(result.redirectUrl);
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setLoading(false);
    }
  }

  const requestParams = new URLSearchParams();
  if (serviceSlugs.length) requestParams.set("services", serviceSlugs.join(","));
  if (packageSlugs.length) requestParams.set("packages", packageSlugs.join(","));

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <form onSubmit={onSubmit} className="flex flex-col gap-4 rounded-2xl border border-border bg-white p-6 shadow-card sm:p-8">
        <h2 className="text-base font-bold text-foreground">اطلاعات خریدار</h2>
        <label className="grid gap-1.5 text-sm">
          <span className="font-semibold">نام و نام خانوادگی</span>
          <input
            required
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            className="h-11 rounded-lg border border-border bg-white px-3"
            autoComplete="name"
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          <span className="font-semibold">موبایل</span>
          <input
            required
            inputMode="tel"
            value={mobile}
            onChange={(event) => setMobile(event.target.value)}
            className="h-11 rounded-lg border border-border bg-white px-3"
            dir="ltr"
            autoComplete="tel"
            placeholder="0912…"
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          <span className="font-semibold">ایمیل (اختیاری)</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-11 rounded-lg border border-border bg-white px-3"
            dir="ltr"
            autoComplete="email"
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          <span className="font-semibold">توضیح سفارش (اختیاری)</span>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            className="rounded-lg border border-border bg-white px-3 py-2"
            maxLength={1000}
          />
        </label>

        {error ? (
          <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        ) : null}

        <Button type="submit" disabled={loading || !lines.length}>
          {loading ? "در حال انتقال به درگاه…" : "پرداخت و ثبت سفارش"}
        </Button>
        <p className="text-xs text-muted-foreground">
          مبلغ نهایی از کاتالوگ محاسبه می‌شود. بعد از پرداخت موفق، سفارش در پنل ثبت می‌شود.
        </p>
      </form>

      <aside className="rounded-2xl border border-border bg-white p-6 shadow-card sm:p-8">
        <h2 className="text-base font-bold text-foreground">خلاصه سبد</h2>
        <ul className="mt-4 space-y-3">
          {lines.map((line) => (
            <li key={line.slug} className="border-b border-border pb-3 text-sm last:border-0">
              <div className="font-semibold text-foreground">{line.title}</div>
              <div className="mt-1 text-muted-foreground">
                {line.priceType === "from" ? "شروع از " : null}
                {line.discounted ? (
                  <>
                    <del className="ml-2 text-xs">{formatPersianNumber(line.listPrice)}</del>
                    <strong className="text-emerald-700">{formatPersianNumber(line.payablePrice)} تومان</strong>
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      <Sparkles size={11} aria-hidden /> ۵۰٪ تخفیف با سفارش چاپ
                    </span>
                  </>
                ) : (
                  `${formatPersianNumber(line.payablePrice)} تومان`
                )}
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-sm">
          <span>مبلغ قابل پرداخت</span>
          <strong className="text-base text-primary">{formatPersianNumber(payableTotal)} تومان</strong>
        </div>
        {packageSlugs.length > 0 ? (
          <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950">
            بسته‌های انتخاب‌شده قیمت ثابت ندارند و در این پرداخت نیستند. برای آن‌ها{" "}
            <Link href={`/request?${requestParams}`} className="font-bold underline underline-offset-2">
              درخواست جداگانه
            </Link>{" "}
            ثبت کنید.
          </p>
        ) : null}
      </aside>
    </div>
  );
}
