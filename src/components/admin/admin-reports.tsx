"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

type Report = { total: number; byStatus: { status: string; count: number }[]; byKind: { kind: string; count: number }[]; byDay: { day: string; count: number }[] };
const statusLabels: Record<string, string> = { new: "جدید", in_progress: "در حال پیگیری", completed: "انجام‌شده", cancelled: "لغوشده" };
const kindLabels: Record<string, string> = { inquiry: "درخواست پروژه", consultation: "مشاوره" };
const nav = [["/admin", "درخواست‌ها"], ["/admin/catalog", "کاتالوگ"], ["/admin/content", "محتوا"], ["/admin/reports", "گزارش‌ها"], ["/admin/settings", "تنظیمات"], ["/admin/audit", "رخدادها"]];
function localDate(date: Date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; }
function formatDay(day: string) { return new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${day}T12:00:00Z`)); }

export default function AdminReports() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [status, setStatus] = useState("");
  const [kind, setKind] = useState("");
  const [report, setReport] = useState<Report | null>(null);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const params = useMemo(() => new URLSearchParams({ from, to, ...(status ? { status } : {}), ...(kind ? { kind } : {}) }), [from, to, status, kind]);
  const load = useCallback(async (query: URLSearchParams) => {
    setLoading(true); setError("");
    try {
      const response = await fetch(`/api/admin/reports?${query}`, { cache: "no-store" });
      const result = await response.json();
      if (response.status === 401) { setAuthenticated(false); return; }
      if (!response.ok) throw new Error(result.error ?? "دریافت گزارش انجام نشد.");
      setReport(result as Report);
    } catch (loadError) { setError(loadError instanceof Error ? loadError.message : "دریافت گزارش انجام نشد."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    const today = new Date();
    const monthAgo = new Date(today);
    monthAgo.setDate(today.getDate() - 30);
    setFrom(localDate(monthAgo));
    setTo(localDate(today));
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/login", { cache: "no-store" }).then((response) => response.json()).then((result) => {
      if (!active) return;
      setAuthenticated(Boolean(result.authenticated));
    }).catch(() => { if (active) { setAuthenticated(false); setError("ارتباط با سرور برقرار نشد."); } });
    return () => { active = false; };
  }, []);

  useEffect(() => { if (authenticated && from && to) void load(params); }, [authenticated, from, to, load, params]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "ورود انجام نشد.");
      setPassword(""); setAuthenticated(true);
    } catch (loginError) { setError(loginError instanceof Error ? loginError.message : "ورود انجام نشد."); }
    finally { setBusy(false); }
  }
  function apply(event: FormEvent<HTMLFormElement>) { event.preventDefault(); void load(params); }
  const csvParams = new URLSearchParams(params); csvParams.set("format", "csv");

  if (authenticated === null) return <main dir="rtl" className="grid min-h-screen place-items-center bg-slate-50 text-slate-600">در حال بررسی دسترسی…</main>;
  if (!authenticated) return <main dir="rtl" className="grid min-h-screen place-items-center bg-slate-50 px-4"><form onSubmit={login} className="w-full max-w-md rounded-3xl border bg-white p-7 shadow-xl"><h1 className="text-2xl font-black">ورود مدیر</h1><label className="mt-6 block text-sm font-semibold">رمز عبور<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-xl border p-3" /></label>{error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}<button disabled={busy} className="mt-5 w-full rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white">ورود به پنل</button></form></main>;

  return <main dir="rtl" className="min-h-screen bg-slate-50 text-slate-900"><header className="border-b bg-white"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-6"><div><a href="/" className="text-sm font-bold text-blue-700">پارس نگار</a><h1 className="mt-1 text-xl font-black">گزارش درخواست‌ها</h1></div><nav className="flex flex-wrap gap-2" aria-label="بخش‌های مدیریت">{nav.map(([href, label]) => <a key={href} href={href} aria-current={href === "/admin/reports" ? "page" : undefined} className={`rounded-xl border px-3 py-2 text-xs font-semibold ${href === "/admin/reports" ? "border-blue-700 bg-blue-700 text-white" : "border-slate-300 hover:bg-slate-50"}`}>{label}</a>)}<button onClick={async () => { await fetch("/api/admin/login", { method: "DELETE" }); window.location.href = "/admin"; }} className="rounded-xl border border-slate-300 px-3 py-2 text-xs">خروج</button></nav></div></header>
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-7 sm:px-6"><form onSubmit={apply} className="flex flex-wrap items-end gap-3 rounded-2xl border bg-white p-4 shadow-sm"><label className="text-xs font-semibold">از تاریخ<input type="date" required value={from} onChange={(event) => setFrom(event.target.value)} className="mt-1 block rounded-lg border p-2 text-sm" /></label><label className="text-xs font-semibold">تا تاریخ<input type="date" required value={to} onChange={(event) => setTo(event.target.value)} className="mt-1 block rounded-lg border p-2 text-sm" /></label><label className="text-xs font-semibold">وضعیت<select value={status} onChange={(event) => setStatus(event.target.value)} className="mt-1 block rounded-lg border p-2 text-sm"><option value="">همه وضعیت‌ها</option>{Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label><label className="text-xs font-semibold">نوع<select value={kind} onChange={(event) => setKind(event.target.value)} className="mt-1 block rounded-lg border p-2 text-sm"><option value="">همه نوع‌ها</option>{Object.entries(kindLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label><button disabled={loading} className="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white">{loading ? "در حال دریافت…" : "اعمال فیلتر"}</button><a href={`/api/admin/reports?${csvParams}`} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50">CSV (حداکثر ۱۰٬۰۰۰ ردیف)</a></form>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {report && <><section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"><div className="rounded-2xl border bg-white p-4"><p className="text-sm text-slate-500">کل درخواست‌های بازه</p><p className="mt-2 text-2xl font-black">{report.total.toLocaleString("fa-IR")}</p></div>{Object.entries(statusLabels).map(([key, label]) => <div key={key} className="rounded-2xl border bg-white p-4"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-black">{(report.byStatus.find((row) => row.status === key)?.count ?? 0).toLocaleString("fa-IR")}</p></div>)}</section>
      <div className="grid gap-5 lg:grid-cols-[1fr_2fr]"><section className="rounded-2xl border bg-white p-5"><h2 className="font-bold">بر اساس نوع درخواست</h2><ul className="mt-3 space-y-3">{report.byKind.map((row) => <li key={row.kind} className="flex justify-between border-b pb-2 text-sm"><span>{kindLabels[row.kind] ?? row.kind}</span><b>{row.count.toLocaleString("fa-IR")}</b></li>)}{report.byKind.length === 0 && <li className="text-sm text-slate-500">در این بازه درخواستی ثبت نشده است.</li>}</ul></section><section className="rounded-2xl border bg-white p-5"><h2 className="font-bold">روند روزانه</h2><div className="mt-3 overflow-x-auto"><table className="w-full text-right text-sm"><thead><tr className="border-b text-slate-500"><th className="py-2 font-medium">تاریخ</th><th className="py-2 font-medium">درخواست‌ها</th></tr></thead><tbody>{report.byDay.map((row) => <tr key={row.day} className="border-b last:border-0"><td className="py-2">{formatDay(row.day)}</td><td className="py-2 font-semibold">{row.count.toLocaleString("fa-IR")}</td></tr>)}{report.byDay.length === 0 && <tr><td colSpan={2} className="py-5 text-center text-slate-500">داده‌ای برای نمایش نیست.</td></tr>}</tbody></table></div></section></div></>}
    </div>
  </main>;
}
