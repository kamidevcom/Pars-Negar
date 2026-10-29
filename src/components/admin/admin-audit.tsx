"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";

type AuditEvent = { id: number; actor: string; action: string; entity_type: string; entity_id: string; metadata: Record<string, unknown>; created_at: string };
const nav = [["/admin", "درخواست‌ها"], ["/admin/catalog", "کاتالوگ"], ["/admin/content", "محتوا"], ["/admin/reports", "گزارش‌ها"], ["/admin/settings", "تنظیمات"], ["/admin/audit", "رخدادها"]];
const labels: Record<string, string> = { "admin.login": "ورود مدیر", "submission.updated": "به‌روزرسانی درخواست", "settings.updated": "تغییر تنظیمات", "content.post": "ایجاد محتوا", "content.patch": "ویرایش محتوا", "content.deleted": "حذف محتوا", "catalog.post": "ایجاد مورد کاتالوگ", "catalog.patch": "ویرایش کاتالوگ" };
function date(value: string) { return new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)); }

export default function AdminAudit() {
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const limit = 100;
  const load = useCallback(async () => {
    setError("");
    try {
      const response = await fetch(`/api/admin/audit?limit=${limit}&offset=${offset}`, { cache: "no-store" });
      const result = await response.json();
      if (response.status === 401) { setAuthenticated(false); return; }
      if (!response.ok) throw new Error(result.error ?? "دریافت رخدادها انجام نشد.");
      setEvents(result.events as AuditEvent[]); setTotal(Number(result.total ?? 0));
    } catch (loadError) { setError(loadError instanceof Error ? loadError.message : "دریافت رخدادها انجام نشد."); }
  }, [offset]);
  useEffect(() => {
    let active = true;
    fetch("/api/admin/login", { cache: "no-store" }).then((response) => response.json()).then((result) => {
      if (!active) return;
      setAuthenticated(Boolean(result.authenticated));
    }).catch(() => { if (active) { setAuthenticated(false); setError("ارتباط با سرور برقرار نشد."); } });
    return () => { active = false; };
  }, []);
  useEffect(() => { if (authenticated) void load(); }, [authenticated, load]);
  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error ?? "ورود انجام نشد.");
      setPassword(""); setAuthenticated(true);
    } catch (loginError) { setError(loginError instanceof Error ? loginError.message : "ورود انجام نشد."); }
    finally { setBusy(false); }
  }
  if (authenticated === null) return <main dir="rtl" className="grid min-h-screen place-items-center bg-slate-50 text-slate-600">در حال بررسی دسترسی…</main>;
  if (!authenticated) return <main dir="rtl" className="grid min-h-screen place-items-center bg-slate-50 px-4"><form onSubmit={login} className="w-full max-w-md rounded-3xl border bg-white p-7 shadow-xl"><h1 className="text-2xl font-black">ورود مدیر</h1><label className="mt-6 block text-sm font-semibold">رمز عبور<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-xl border p-3" /></label>{error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}<button disabled={busy} className="mt-5 w-full rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white">ورود به پنل</button></form></main>;
  return <main dir="rtl" className="min-h-screen bg-slate-50 text-slate-900"><header className="border-b bg-white"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-6"><div><a href="/" className="text-sm font-bold text-blue-700">پارس نگار</a><h1 className="mt-1 text-xl font-black">رخدادهای مدیریتی</h1></div><nav className="flex flex-wrap gap-2" aria-label="بخش‌های مدیریت">{nav.map(([href, label]) => <a key={href} href={href} aria-current={href === "/admin/audit" ? "page" : undefined} className={`rounded-xl border px-3 py-2 text-xs font-semibold ${href === "/admin/audit" ? "border-blue-700 bg-blue-700 text-white" : "border-slate-300 hover:bg-slate-50"}`}>{label}</a>)}<button onClick={async () => { await fetch("/api/admin/login", { method: "DELETE" }); window.location.href = "/admin"; }} className="rounded-xl border border-slate-300 px-3 py-2 text-xs">خروج</button></nav></div></header><div className="mx-auto max-w-5xl px-4 py-7 sm:px-6">{error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}<section className="rounded-2xl border bg-white p-4 shadow-sm"><div className="flex items-center justify-between"><h2 className="font-bold">تاریخچهٔ فعالیت‌ها</h2><span className="text-sm text-slate-500">{total.toLocaleString("fa-IR")} رخداد</span></div><ul className="mt-3 divide-y">{events.map((event) => <li key={event.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:gap-4"><time className="shrink-0 text-xs text-slate-500">{date(event.created_at)}</time><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{labels[event.action] ?? event.action}</p><p className="mt-1 truncate text-xs text-slate-500">{event.entity_type} · {event.entity_id}{event.metadata.status ? ` · وضعیت: ${event.metadata.status}` : ""}{event.metadata.published !== undefined ? ` · ${event.metadata.published ? "منتشر" : "پیش‌نویس"}` : ""}</p></div><span className="text-xs text-slate-400">{event.actor}</span></li>)}{events.length === 0 && <li className="py-8 text-center text-sm text-slate-500">هنوز رخدادی ثبت نشده است.</li>}</ul><div className="mt-4 flex items-center justify-between border-t pt-4"><button disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - limit))} className="rounded-lg border px-3 py-2 text-xs disabled:opacity-40">جدیدتر</button><span className="text-xs text-slate-500">{(offset + 1).toLocaleString("fa-IR")} تا {Math.min(offset + limit, total).toLocaleString("fa-IR")}</span><button disabled={offset + limit >= total} onClick={() => setOffset(offset + limit)} className="rounded-lg border px-3 py-2 text-xs disabled:opacity-40">قدیمی‌تر</button></div></section></div></main>;
}
