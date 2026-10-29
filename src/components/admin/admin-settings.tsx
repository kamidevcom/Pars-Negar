"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { ContactChannel, ContactConfiguration, SocialLink } from "@/lib/types";

type Settings = { contact: ContactConfiguration; telegramChatId: string; telegramBotConfigured: boolean; updatedAt: string | null };
const panelLinks = [["/admin", "درخواست‌ها"], ["/admin/catalog", "کاتالوگ"], ["/admin/content", "محتوا"], ["/admin/reports", "گزارش‌ها"], ["/admin/settings", "تنظیمات"], ["/admin/audit", "رخدادها"]];

export default function AdminSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const response = await fetch("/api/admin/settings", { cache: "no-store" });
      const result = await response.json();
      if (response.status === 401) { setAuthenticated(false); return; }
      if (!response.ok) throw new Error(result.error ?? "دریافت تنظیمات انجام نشد.");
      setSettings(result as Settings);
    } catch (loadError) { setError(loadError instanceof Error ? loadError.message : "دریافت تنظیمات انجام نشد."); }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/login", { cache: "no-store" }).then((response) => response.json()).then((result) => {
      if (!active) return;
      setAuthenticated(Boolean(result.authenticated));
      if (result.authenticated) void load();
    }).catch(() => { if (active) { setAuthenticated(false); setError("ارتباط با سرور برقرار نشد."); } });
    return () => { active = false; };
  }, [load]);

  function updateContact<K extends keyof ContactConfiguration>(key: K, value: ContactConfiguration[K]) {
    setSettings((current) => current ? { ...current, contact: { ...current.contact, [key]: value } } : current);
  }
  function updateChannel(index: number, patch: Partial<ContactChannel>) {
    if (!settings) return;
    updateContact("channels", settings.contact.channels.map((channel, i) => i === index ? { ...channel, ...patch } : channel));
  }
  function updateSocial(index: number, patch: Partial<SocialLink>) {
    if (!settings) return;
    updateContact("socials", settings.contact.socials.map((social, i) => i === index ? { ...social, ...patch } : social));
  }

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "ورود انجام نشد.");
      setPassword(""); setAuthenticated(true); await load();
    } catch (loginError) { setError(loginError instanceof Error ? loginError.message : "ورود انجام نشد."); }
    finally { setBusy(false); }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!settings) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "ذخیره تنظیمات انجام نشد.");
      setNotice("تنظیمات ذخیره شد و در سایت به‌روزرسانی می‌شود.");
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "ذخیره تنظیمات انجام نشد."); }
    finally { setBusy(false); }
  }

  if (authenticated === null) return <main dir="rtl" className="grid min-h-screen place-items-center bg-slate-50 text-slate-600">در حال بررسی دسترسی…</main>;
  if (!authenticated) return <main dir="rtl" className="grid min-h-screen place-items-center bg-slate-50 px-4"><form onSubmit={login} className="w-full max-w-md rounded-3xl border bg-white p-7 shadow-xl"><a href="/" className="text-sm font-bold text-blue-700">پارس نگار</a><h1 className="mt-6 text-2xl font-black">ورود مدیر</h1><label className="mt-6 block text-sm font-semibold">رمز عبور<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-xl border p-3" /></label>{error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}<button disabled={busy} className="mt-5 w-full rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white">{busy ? "در حال ورود…" : "ورود به پنل"}</button></form></main>;

  return <main dir="rtl" className="min-h-screen bg-slate-50 text-slate-900">
    <header className="border-b bg-white"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-6"><div><a href="/" className="text-sm font-bold text-blue-700">پارس نگار</a><h1 className="mt-1 text-xl font-black">تنظیمات سایت</h1></div><nav className="flex flex-wrap gap-2" aria-label="بخش‌های مدیریت">{panelLinks.map(([href, label]) => <a key={href} href={href} aria-current={href === "/admin/settings" ? "page" : undefined} className={`rounded-xl border px-3 py-2 text-xs font-semibold ${href === "/admin/settings" ? "border-blue-700 bg-blue-700 text-white" : "border-slate-300 hover:bg-slate-50"}`}>{label}</a>)}<button onClick={async () => { await fetch("/api/admin/login", { method: "DELETE" }); window.location.href = "/admin"; }} className="rounded-xl border border-slate-300 px-3 py-2 text-xs">خروج</button></nav></div></header>
    <div className="mx-auto max-w-4xl px-4 py-7 sm:px-6">
      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}{notice && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</p>}
      {!settings ? <p className="rounded-2xl border bg-white p-6 text-sm text-slate-500">در حال دریافت تنظیمات…</p> : <form onSubmit={save} className="space-y-5">
        <section className="rounded-2xl border bg-white p-5 shadow-sm"><h2 className="font-bold">راه‌های ارتباطی سایت</h2><p className="mt-1 text-sm leading-6 text-slate-500">این اطلاعات در صفحه تماس، پرسش‌های متداول و پابرگ سایت نمایش داده می‌شود.</p><div className="mt-4 space-y-3">{settings.contact.channels.map((channel, index) => <div key={index} className="grid gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-2"><label className="text-xs font-semibold">عنوان<input required value={channel.label} onChange={(event) => updateChannel(index, { label: event.target.value })} className="mt-1 w-full rounded-lg border p-2 text-sm font-normal" /></label><label className="text-xs font-semibold">مقدار / شماره<input required value={channel.value} onChange={(event) => updateChannel(index, { value: event.target.value })} className="mt-1 w-full rounded-lg border p-2 text-sm font-normal" /></label><label className="text-xs font-semibold">پیوند (tel:, mailto: یا https)<input value={channel.href ?? ""} onChange={(event) => updateChannel(index, { href: event.target.value })} className="mt-1 w-full rounded-lg border p-2 text-sm font-normal" /></label><label className="text-xs font-semibold">یادداشت<input value={channel.note ?? ""} onChange={(event) => updateChannel(index, { note: event.target.value })} className="mt-1 w-full rounded-lg border p-2 text-sm font-normal" /></label><label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={channel.isPlaceholder} onChange={(event) => updateChannel(index, { isPlaceholder: event.target.checked })} />به‌عنوان نمونه نشان داده شود</label><button type="button" onClick={() => updateContact("channels", settings.contact.channels.filter((_, i) => i !== index))} className="justify-self-start text-xs text-red-700">حذف این راه</button></div>)}</div><button type="button" onClick={() => updateContact("channels", [...settings.contact.channels, { label: "راه تماس جدید", value: "", isPlaceholder: false }])} className="mt-3 rounded-lg border px-3 py-2 text-xs font-semibold">افزودن راه تماس</button><div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-sm font-semibold">ساعات پاسخ‌گویی<input required value={settings.contact.hours} onChange={(event) => updateContact("hours", event.target.value)} className="mt-2 w-full rounded-xl border p-3 font-normal" /></label><label className="text-sm font-semibold">توضیح مراجعه حضوری<input required value={settings.contact.addressNote} onChange={(event) => updateContact("addressNote", event.target.value)} className="mt-2 w-full rounded-xl border p-3 font-normal" /></label></div></section>
        <section className="rounded-2xl border bg-white p-5 shadow-sm"><h2 className="font-bold">شبکه‌های اجتماعی</h2><div className="mt-4 space-y-3">{settings.contact.socials.map((social, index) => <div key={index} className="grid gap-3 rounded-xl border p-3 sm:grid-cols-[1fr_2fr_auto_auto]"><label className="text-xs font-semibold">عنوان<input required value={social.label} onChange={(event) => updateSocial(index, { label: event.target.value })} className="mt-1 w-full rounded-lg border p-2 text-sm font-normal" /></label><label className="text-xs font-semibold">نشانی https<input required value={social.href} onChange={(event) => updateSocial(index, { href: event.target.value })} className="mt-1 w-full rounded-lg border p-2 text-sm font-normal" /></label><label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={social.configured} onChange={(event) => updateSocial(index, { configured: event.target.checked })} />نمایش</label><button type="button" onClick={() => updateContact("socials", settings.contact.socials.filter((_, i) => i !== index))} className="text-xs text-red-700">حذف</button></div>)}</div><button type="button" onClick={() => updateContact("socials", [...settings.contact.socials, { label: "شبکه اجتماعی", href: "https://", configured: true }])} className="mt-3 rounded-lg border px-3 py-2 text-xs font-semibold">افزودن شبکه اجتماعی</button></section>
        <section className="rounded-2xl border bg-white p-5 shadow-sm"><h2 className="font-bold">اعلان تلگرام درخواست‌ها</h2><p className="mt-1 text-sm leading-6 text-slate-500">توکن ربات در پنل ذخیره نمی‌شود؛ آن را با نام TELEGRAM_BOT_TOKEN در محیط سرور تنظیم کنید. شناسهٔ مقصد را می‌توانید اینجا مدیریت کنید.</p><label className="mt-4 block text-sm font-semibold">شناسه گروه/گفت‌وگو<input dir="ltr" value={settings.telegramChatId} onChange={(event) => setSettings({ ...settings, telegramChatId: event.target.value })} placeholder="مثلاً -1001234567890" className="mt-2 w-full rounded-xl border p-3 text-left font-normal" /></label><p className={`mt-2 text-xs ${settings.telegramBotConfigured ? "text-emerald-700" : "text-amber-700"}`}>{settings.telegramBotConfigured ? "توکن ربات در محیط سرور تنظیم شده است." : "توکن ربات در محیط سرور تنظیم نشده؛ اعلان ارسال نخواهد شد."}</p><label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={settings.contact.mapConfigured} onChange={(event) => updateContact("mapConfigured", event.target.checked)} />نقشه در سایت آماده است</label><label className="mt-3 block text-sm font-semibold">یادداشت نقشه<input value={settings.contact.mapNote} onChange={(event) => updateContact("mapNote", event.target.value)} className="mt-2 w-full rounded-xl border p-3 font-normal" /></label></section>
        <div className="flex justify-end"><button disabled={busy} className="rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white disabled:opacity-50">{busy ? "در حال ذخیره…" : "ذخیره تنظیمات"}</button></div>
      </form>}
    </div>
  </main>;
}
