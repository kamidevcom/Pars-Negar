"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminAccessLoading, AdminHeader } from "./admin-header";

interface Report {
  from: string;
  to: string;
  summary: { total: number; open: number; overdue: number; orderValue: number; paidToDate: number; balance: number; receiptsInPeriod: number };
  byStatus: { status: string; count: number; orderValue: number }[];
  byStaff: { staffName: string; status: string; count: number; overdue: number }[];
  dailyOrders: { day: string; count: number; value: number }[];
  dailyPayments: { day: string; amount: number }[];
}

const statusLabels: Record<string, string> = {
  new: "جدید", reviewing: "در حال بررسی", in_progress: "در حال اجرا", ready: "آماده تحویل",
  delivered: "تحویل‌شده", on_hold: "متوقف", needs_revision: "نیازمند اصلاح", cancelled: "لغوشده",
};
const amount = (value: number) => `${Number(value).toLocaleString("fa-IR")} تومان`;
function localDate(date: Date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; }
function formatDay(day: string) { return new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${day}T12:00:00Z`)); }

export default function AdminPrintReports() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const params = useMemo(() => new URLSearchParams({ from, to }), [from, to]);
  const load = useCallback(async (query: URLSearchParams) => {
    setLoading(true); setError("");
    try {
      const response = await fetch(`/api/admin/print-reports?${query}`, { cache: "no-store" });
      const result = await response.json();
      if (response.status === 401) { setAuthenticated(false); return; }
      if (!response.ok) throw new Error(result.error || "دریافت گزارش انجام نشد.");
      setReport(result as Report);
    } catch (loadError) { setError(loadError instanceof Error ? loadError.message : "دریافت گزارش انجام نشد."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    const today = new Date();
    setFrom(localDate(new Date(today.getFullYear(), today.getMonth(), 1)));
    setTo(localDate(today));
  }, []);
  useEffect(() => {
    let active = true;
    fetch("/api/admin/login", { cache: "no-store" }).then((response) => response.json()).then((result) => { if (active) setAuthenticated(Boolean(result.authenticated)); }).catch(() => { if (active) { setAuthenticated(false); setError("ارتباط با سرور برقرار نشد."); } });
    return () => { active = false; };
  }, []);
  useEffect(() => { if (authenticated && from && to) void load(params); }, [authenticated, from, to, load, params]);

  const staffTotals = useMemo(() => {
    const totals = new Map<string, { count: number; overdue: number }>();
    for (const row of report?.byStaff ?? []) {
      const current = totals.get(row.staffName) ?? { count: 0, overdue: 0 };
      current.count += row.count; current.overdue += row.overdue; totals.set(row.staffName, current);
    }
    return [...totals.entries()].map(([staffName, values]) => ({ staffName, ...values })).sort((a, b) => b.count - a.count);
  }, [report]);
  const csvParams = new URLSearchParams(params); csvParams.set("format", "csv");
  const maxDailyOrders = Math.max(1, ...((report?.dailyOrders ?? []).map((row) => row.count)));

  if (authenticated === null) return <AdminAccessLoading />;
  if (!authenticated) return <main className="grid min-h-screen place-items-center bg-slate-50 px-4" dir="rtl"><p className="rounded-2xl border bg-white p-6 text-sm text-slate-600">برای مشاهدهٔ گزارش چاپخانه وارد پنل شوید.</p></main>;

  return <main className="min-h-screen bg-slate-50 text-slate-900">
    <AdminHeader section="print-reports"><a href="/admin/print/orders" className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold hover:bg-slate-50">سفارش‌ها</a><a href="/admin/print/staff" className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold hover:bg-slate-50">کارکنان</a></AdminHeader>
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
      <form onSubmit={(event) => { event.preventDefault(); void load(params); }} className="flex flex-wrap items-end gap-3 rounded-2xl border bg-white p-4">
        <label className="text-xs font-semibold">از تاریخ<input required type="date" value={from} onChange={(event) => setFrom(event.target.value)} className="mt-1 block rounded-lg border p-2 text-sm" /></label>
        <label className="text-xs font-semibold">تا تاریخ<input required type="date" value={to} onChange={(event) => setTo(event.target.value)} className="mt-1 block rounded-lg border p-2 text-sm" /></label>
        <button disabled={loading} className="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{loading ? "در حال دریافت…" : "به‌روزرسانی گزارش"}</button>
        <a href={`/api/admin/print-reports?${csvParams}`} className="rounded-xl border px-4 py-2.5 text-sm font-semibold hover:bg-slate-50">خروجی سفارش‌ها CSV</a>
        <p className="w-full text-xs text-slate-500">سفارش‌ها بر اساس تاریخ ثبت فیلتر می‌شوند؛ دریافتی بر اساس روز وصول و مانده تا امروز محاسبه می‌شود.</p>
      </form>
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {loading && !report && <p role="status" className="rounded-2xl border bg-white p-8 text-center text-sm text-slate-500">در حال محاسبهٔ گزارش…</p>}
      {report && <>
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
          <div className="rounded-2xl border bg-white p-4"><p className="text-xs text-slate-500">کل سفارش‌های بازه</p><strong className="mt-2 block text-2xl">{report.summary.total.toLocaleString("fa-IR")}</strong></div>
          <div className="rounded-2xl border bg-white p-4"><p className="text-xs text-slate-500">سفارش‌های باز</p><strong className="mt-2 block text-2xl text-blue-800">{report.summary.open.toLocaleString("fa-IR")}</strong></div>
          <div className="rounded-2xl border bg-white p-4"><p className="text-xs text-slate-500">موعدگذشته و باز</p><strong className="mt-2 block text-2xl text-red-700">{report.summary.overdue.toLocaleString("fa-IR")}</strong></div>
          <div className="rounded-2xl border bg-white p-4"><p className="text-xs text-slate-500">ارزش سفارش‌ها</p><strong className="mt-2 block text-base">{amount(report.summary.orderValue)}</strong></div>
          <div className="rounded-2xl border bg-white p-4"><p className="text-xs text-slate-500">دریافتی در بازه</p><strong className="mt-2 block text-base">{amount(report.summary.receiptsInPeriod)}</strong></div>
          <div className="rounded-2xl border bg-white p-4"><p className="text-xs text-slate-500">ماندهٔ سفارش‌های بازه</p><strong className="mt-2 block text-base">{amount(report.summary.balance)}</strong></div>
        </section>
        <div className="grid gap-5 xl:grid-cols-2">
          <section className="overflow-hidden rounded-2xl border bg-white">
            <div className="border-b p-4"><h2 className="font-bold">وضعیت تولید</h2><p className="mt-1 text-xs text-slate-500">تعداد و ارزش سفارش‌ها بر اساس وضعیت</p></div>
            {report.byStatus.length ? <div className="overflow-x-auto"><table className="w-full min-w-[440px] text-right text-sm"><thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="p-3">وضعیت</th><th className="p-3">تعداد</th><th className="p-3">ارزش سفارش‌ها</th></tr></thead><tbody>{report.byStatus.map((row) => <tr key={row.status} className="border-t"><td className="p-3 font-semibold">{statusLabels[row.status] ?? row.status}</td><td className="p-3">{row.count.toLocaleString("fa-IR")}</td><td className="p-3">{amount(row.orderValue)}</td></tr>)}</tbody></table></div> : <p className="p-8 text-center text-sm text-slate-500">در این بازه سفارشی ثبت نشده است.</p>}
          </section>
          <section className="overflow-hidden rounded-2xl border bg-white">
            <div className="border-b p-4"><h2 className="font-bold">بار کاری کارکنان</h2><p className="mt-1 text-xs text-slate-500">شامل سفارش‌های تخصیص‌نیافته</p></div>
            {staffTotals.length ? <div className="overflow-x-auto"><table className="w-full min-w-[400px] text-right text-sm"><thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="p-3">مسئول</th><th className="p-3">سفارش‌ها</th><th className="p-3">موعدگذشته</th></tr></thead><tbody>{staffTotals.map((row) => <tr key={row.staffName} className="border-t"><td className="p-3 font-semibold">{row.staffName}</td><td className="p-3">{row.count.toLocaleString("fa-IR")}</td><td className="p-3">{row.overdue.toLocaleString("fa-IR")}</td></tr>)}</tbody></table></div> : <p className="p-8 text-center text-sm text-slate-500">داده‌ای برای نمایش نیست.</p>}
          </section>
        </div>
        <section className="overflow-hidden rounded-2xl border bg-white">
          <div className="border-b p-4"><h2 className="font-bold">روند روزانهٔ سفارش</h2><p className="mt-1 text-xs text-slate-500">ارزش سفارش‌ها بر اساس تاریخ ثبت و دریافتی‌ها بر اساس تاریخ وصول</p></div>
          {report.dailyOrders.length || report.dailyPayments.length ? <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-right text-sm"><thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="p-3">تاریخ</th><th className="p-3">تعداد سفارش</th><th className="p-3">ارزش سفارش‌ها</th><th className="p-3">دریافتی روز</th><th className="p-3">نمودار سفارش</th></tr></thead><tbody>{Array.from(new Set([...report.dailyOrders.map((row) => row.day), ...report.dailyPayments.map((row) => row.day)])).sort((a, b) => b.localeCompare(a)).map((day) => {
            const orders = report.dailyOrders.find((row) => row.day === day);
            const payments = report.dailyPayments.find((row) => row.day === day);
            const width = orders ? Math.max(3, (orders.count / maxDailyOrders) * 100) : 0;
            return <tr key={day} className="border-t"><td className="p-3">{formatDay(day)}</td><td className="p-3">{(orders?.count ?? 0).toLocaleString("fa-IR")}</td><td className="p-3">{amount(orders?.value ?? 0)}</td><td className="p-3">{amount(payments?.amount ?? 0)}</td><td className="w-36 p-3"><div className="h-2 rounded-full bg-slate-100" role="img" aria-label={`${orders?.count ?? 0} سفارش`}><div className="h-2 rounded-full bg-blue-700" style={{ width: `${width}%` }} /></div></td></tr>;
          })}</tbody></table></div> : <p className="p-8 text-center text-sm text-slate-500">در این بازه سفارش یا دریافتی ثبت نشده است.</p>}
        </section>
      </>}
    </div>
  </main>;
}
