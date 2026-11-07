"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { formatPersianNumber } from "@/lib/format";

const defaultAmount = 150_000;

export function TestCheckoutForm() {
  const [fullName, setFullName] = useState("مشتری آزمایشی");
  const [mobile, setMobile] = useState("09121234567");
  const [email, setEmail] = useState("");
  const [serviceTitle, setServiceTitle] = useState("کارت ویزیت آزمایشی");
  const [serviceSlug, setServiceSlug] = useState("business-card");
  const [amount, setAmount] = useState(String(defaultAmount));
  const [description, setDescription] = useState("پرداخت تستی برای بررسی جریان خرید");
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
          serviceTitle,
          serviceSlug: serviceSlug || undefined,
          amount: Number(amount),
          description: description || undefined,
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
      window.location.assign(result.redirectUrl);
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setLoading(false);
    }
  }

  const amountNumber = Number(amount);

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <label className="grid gap-1.5 text-sm">
        <span className="font-semibold text-foreground">نام و نام خانوادگی</span>
        <input
          required
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          className="h-11 rounded-lg border border-border bg-white px-3"
        />
      </label>
      <label className="grid gap-1.5 text-sm">
        <span className="font-semibold text-foreground">موبایل</span>
        <input
          required
          inputMode="tel"
          value={mobile}
          onChange={(event) => setMobile(event.target.value)}
          className="h-11 rounded-lg border border-border bg-white px-3"
          dir="ltr"
        />
      </label>
      <label className="grid gap-1.5 text-sm">
        <span className="font-semibold text-foreground">ایمیل (اختیاری)</span>
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="h-11 rounded-lg border border-border bg-white px-3"
          dir="ltr"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm">
          <span className="font-semibold text-foreground">عنوان خدمت</span>
          <input
            required
            value={serviceTitle}
            onChange={(event) => setServiceTitle(event.target.value)}
            className="h-11 rounded-lg border border-border bg-white px-3"
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          <span className="font-semibold text-foreground">اسلاگ خدمت</span>
          <input
            value={serviceSlug}
            onChange={(event) => setServiceSlug(event.target.value)}
            className="h-11 rounded-lg border border-border bg-white px-3"
            dir="ltr"
          />
        </label>
      </div>
      <label className="grid gap-1.5 text-sm">
        <span className="font-semibold text-foreground">مبلغ (تومان)</span>
        <input
          required
          inputMode="numeric"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          className="h-11 rounded-lg border border-border bg-white px-3"
          dir="ltr"
        />
        {Number.isFinite(amountNumber) && amountNumber > 0 ? (
          <small className="text-muted-foreground">
            {formatPersianNumber(amountNumber)} تومان
          </small>
        ) : null}
      </label>
      <label className="grid gap-1.5 text-sm">
        <span className="font-semibold text-foreground">توضیح</span>
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={3}
          className="rounded-lg border border-border bg-white px-3 py-2"
        />
      </label>

      {error ? (
        <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      <Button type="submit" disabled={loading} className="mt-2">
        {loading ? "در حال ایجاد سفارش…" : "ادامه به درگاه آزمایشی"}
      </Button>
    </form>
  );
}
