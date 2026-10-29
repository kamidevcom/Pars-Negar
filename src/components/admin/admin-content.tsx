"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

type Kind = "article" | "portfolio" | "faq" | "site_text";
type Entry = { kind: Kind; id: string; slug: string; sortOrder: number; content: Record<string, unknown>; isPublished: boolean; isDeleted: boolean };
type Draft = { kind: Kind; id: string; slug: string; sortOrder: string; isPublished: boolean; content: Record<string, unknown> };

const labels: Record<Kind, string> = { article: "مقاله‌ها", portfolio: "نمونه‌کارها", faq: "پرسش‌های متداول", site_text: "متن‌های ثابت" };
const categoryLabels: Record<string, string> = { general: "عمومی", "services-pricing": "خدمات و قیمت", "process-timeline": "فرایند و زمان", "support-followup": "پشتیبانی" };

function toDraft(entry: Entry): Draft {
  const content = { ...entry.content };
  for (const key of ["relatedServiceSlugs", "problem", "objectives", "solution", "servicesDelivered", "outcome"]) {
    if (Array.isArray(content[key])) content[key] = (content[key] as string[]).join("\n");
  }
  if (Array.isArray(content.body)) content.body = JSON.stringify(content.body, null, 2);
  return { kind: entry.kind, id: entry.id, slug: entry.slug, sortOrder: String(entry.sortOrder), isPublished: entry.isPublished && !entry.isDeleted, content };
}

function newDraft(kind: Kind): Draft {
  const seed: Record<Kind, Draft> = {
    article: { kind, id: "", slug: "", sortOrder: "0", isPublished: false, content: { title: "", excerpt: "", imageUrl: "", category: "", publishedAt: new Date().toISOString().slice(0, 10), readingMinutes: 5, author: "تیم پارس نگار", featured: false, relatedServiceSlugs: "", body: "[]" } },
    portfolio: { kind, id: "", slug: "", sortOrder: "0", isPublished: false, content: { title: "", categorySlug: "design-brand", projectType: "", year: "۱۴۰۵", summary: "", imageUrl: "", problem: "", objectives: "", solution: "", servicesDelivered: "", outcome: "", isDemonstration: false, visual: { pattern: 1, tone: "navy" } } },
    faq: { kind, id: "", slug: "", sortOrder: "0", isPublished: false, content: { category: "general", question: "", answer: "" } },
    site_text: { kind, id: "", slug: "", sortOrder: "0", isPublished: true, content: { value: "" } },
  };
  return { ...seed[kind], content: { ...seed[kind].content } };
}

function lines(value: unknown) { return typeof value === "string" ? value.split("\n").map((line) => line.trim()).filter(Boolean) : []; }
function slugify(value: string) { return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

export default function AdminContent() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [kind, setKind] = useState<Kind>("article");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/admin/content", { cache: "no-store" });
      const result = await response.json();
      if (response.status === 401) { setAuthenticated(false); return; }
      if (!response.ok) throw new Error(result.error ?? "دریافت محتوا انجام نشد.");
      setEntries(result.entries as Entry[]);
    } catch (loadError) { setError(loadError instanceof Error ? loadError.message : "دریافت محتوا انجام نشد."); }
    finally { setLoading(false); }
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
  const filtered = useMemo(() => entries.filter((entry) => entry.kind === kind), [entries, kind]);
  const selected = draft ? entries.find((entry) => entry.kind === draft.kind && entry.id === draft.id) : undefined;

  function setField(name: string, value: unknown) {
    setDraft((current) => current ? { ...current, content: { ...current.content, [name]: value } } : current);
  }
  function begin(entry: Entry) { setKind(entry.kind); setDraft(toDraft(entry)); setError(""); setNotice(""); }
  function beginNew() { setDraft(newDraft(kind)); setError(""); setNotice(""); }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    setBusy(true); setError(""); setNotice("");
    try {
      let content = { ...draft.content };
      if (draft.kind === "article") {
        try { content.body = JSON.parse(String(content.body || "[]")); } catch { throw new Error("ساختار بخش‌های مقاله باید JSON معتبر باشد."); }
        content.relatedServiceSlugs = lines(content.relatedServiceSlugs);
        content.readingMinutes = Number(content.readingMinutes);
      }
      if (draft.kind === "portfolio") for (const key of ["problem", "objectives", "solution", "servicesDelivered", "outcome"]) content[key] = lines(content[key]);
      if (draft.kind === "faq" && !draft.slug) content.category = content.category || "general";
      const isNew = !entries.some((entry) => entry.kind === draft.kind && entry.id === draft.id);
      const payload = { ...draft, content, sortOrder: Number(draft.sortOrder), id: draft.id || (draft.kind === "site_text" ? `site${draft.slug}` : `${draft.kind}-${draft.slug}`), slug: draft.slug || (draft.kind === "faq" ? `faq-${Date.now()}` : "") };
      const response = await fetch(`/api/admin/content`, { method: isNew ? "POST" : "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "ذخیره انجام نشد.");
      await load(); setDraft(null); setNotice("محتوا ذخیره شد.");
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "ذخیره انجام نشد."); }
    finally { setBusy(false); }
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

  async function remove(entry: Entry) {
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/content", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: entry.kind, id: entry.id }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "حذف انجام نشد.");
      await load(); setDraft(null); setNotice("محتوا از سایت برداشته شد.");
    } catch (removeError) { setError(removeError instanceof Error ? removeError.message : "حذف انجام نشد."); }
    finally { setBusy(false); }
  }

  const field = (name: string, label: string, multiline = false, hint?: string) => (
    <label className="block text-sm font-semibold">{label}
      {multiline ? <textarea required={name !== "relatedServiceSlugs" && name !== "imageUrl"} rows={4} value={String(draft?.content[name] ?? "")} onChange={(event) => setField(name, event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 p-3 font-normal leading-7" /> : <input required={name !== "imageUrl"} value={String(draft?.content[name] ?? "")} onChange={(event) => setField(name, event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 p-3 font-normal" />}
      {hint && <span className="mt-1 block text-xs font-normal text-slate-500">{hint}</span>}
    </label>
  );

  if (authenticated === null) return <main dir="rtl" className="grid min-h-screen place-items-center bg-slate-50 text-slate-600">در حال بررسی دسترسی…</main>;
  if (!authenticated) return <main dir="rtl" className="grid min-h-screen place-items-center bg-slate-50 px-4 text-slate-900"><form onSubmit={login} className="w-full max-w-md rounded-3xl border bg-white p-7 shadow-xl"><a href="/" className="text-sm font-bold text-blue-700">پارس نگار</a><h1 className="mt-6 text-2xl font-black">ورود مدیر</h1><p className="mt-2 text-sm leading-7 text-slate-500">برای مدیریت محتوای سایت، رمز عبور مدیریت را وارد کنید.</p><label className="mt-6 block text-sm font-semibold">رمز عبور<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-xl border p-3" /></label>{error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}<button disabled={busy} className="mt-5 w-full rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white">{busy ? "در حال ورود…" : "ورود به پنل"}</button><a href="/admin" className="mt-4 block text-center text-sm text-slate-500">بازگشت به پنل</a></form></main>;

  return <main dir="rtl" className="min-h-screen bg-slate-50 text-slate-900">
    <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8"><div><a href="/" className="text-sm font-bold text-blue-700">پارس نگار</a><h1 className="mt-1 text-xl font-black">مدیریت محتوای سایت</h1></div><nav className="flex flex-wrap gap-2" aria-label="بخش‌های مدیریت"><a href="/admin" className="rounded-xl border px-3 py-2 text-sm">درخواست‌ها</a><a href="/admin/catalog" className="rounded-xl border px-3 py-2 text-sm">خدمات و بسته‌ها</a><a href="/admin/content" aria-current="page" className="rounded-xl bg-blue-700 px-3 py-2 text-sm font-semibold text-white">محتوا</a><a href="/admin/reports" className="rounded-xl border px-3 py-2 text-sm">گزارش‌ها</a><a href="/admin/settings" className="rounded-xl border px-3 py-2 text-sm">تنظیمات</a><a href="/admin/audit" className="rounded-xl border px-3 py-2 text-sm">رخدادها</a><button onClick={async () => { await fetch("/api/admin/login", { method: "DELETE" }); window.location.href = "/admin"; }} className="rounded-xl border px-3 py-2 text-sm">خروج</button></nav></div></header>
    <div className="mx-auto grid max-w-7xl gap-5 px-4 py-7 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:px-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-bold">فهرست محتوا</h2>{kind !== "site_text" && <button onClick={beginNew} className="rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white">مورد جدید</button>}</div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">{(Object.keys(labels) as Kind[]).map((item) => <button key={item} onClick={() => { setKind(item); setDraft(null); }} className={`rounded-xl px-3 py-2 text-xs font-semibold ${kind === item ? "bg-blue-50 text-blue-800" : "bg-slate-100 text-slate-600"}`}>{labels[item]}</button>)}</div>
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}{notice && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</p>}
        {loading ? <p className="py-8 text-sm text-slate-500">در حال دریافت…</p> : <ul className="mt-4 divide-y divide-slate-100">{filtered.map((entry) => <li key={entry.id} className="flex items-center gap-3 py-3"><button onClick={() => begin(entry)} className="min-w-0 flex-1 text-right"><span className="block truncate text-sm font-semibold">{String(entry.content.title ?? entry.content.question ?? entry.content.value ?? entry.slug)}</span><span className="mt-1 block text-xs text-slate-500">{entry.isDeleted ? "حذف‌شده" : entry.isPublished ? "منتشرشده" : "پیش‌نویس"} · ترتیب {entry.sortOrder}</span></button>{!entry.isDeleted && <button onClick={() => void remove(entry)} disabled={busy} className="rounded-lg px-3 py-2 text-xs text-red-700 hover:bg-red-50">حذف</button>}</li>)}</ul>}
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        {!draft ? <div className="py-12 text-center text-sm text-slate-500">برای ویرایش یک مورد را انتخاب کنید یا مورد جدید بسازید.</div> : <form onSubmit={save} className="space-y-4">
          <div className="flex items-center justify-between gap-3"><h2 className="font-bold">{selected ? "ویرایش محتوا" : "محتوای جدید"}</h2><span className="rounded-lg bg-blue-50 px-3 py-1 text-xs text-blue-800">{labels[draft.kind]}</span></div>
          {draft.kind === "site_text" ? <>{field("value", "متن", true)}<label className="block text-sm font-semibold">نام فیلد<select value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: event.target.value, id: event.target.value ? `site${event.target.value}` : "" })} disabled={Boolean(selected)} className="mt-2 w-full rounded-xl border border-slate-300 p-3"><option value="tagline">شعار اصلی</option><option value="supportingTagline">شعار پشتیبان</option><option value="description">توضیحات سایت</option></select></label></> : <>
            {draft.kind === "faq" ? <>{field("question", "پرسش")}{field("answer", "پاسخ", true)}<label className="block text-sm font-semibold">دسته<select value={String(draft.content.category)} onChange={(event) => setField("category", event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 p-3">{Object.entries(categoryLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></> : <>
              {field("title", "عنوان")}{draft.kind === "article" ? <>{field("excerpt", "خلاصه", true)}{field("imageUrl", "آدرس تصویر (اختیاری)")}{field("category", "دسته‌بندی")}{field("publishedAt", "تاریخ انتشار")}<label className="block text-sm font-semibold">زمان مطالعه (دقیقه)<input type="number" min="1" value={String(draft.content.readingMinutes ?? 5)} onChange={(event) => setField("readingMinutes", Number(event.target.value))} className="mt-2 w-full rounded-xl border p-3 font-normal" /></label><label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={Boolean(draft.content.featured)} onChange={(event) => setField("featured", event.target.checked)} />مقاله ویژه</label>{field("author", "نویسنده")}{field("relatedServiceSlugs", "شناسه خدمات مرتبط", true)}{field("body", "بخش‌های مقاله (JSON)", true, "هر بخش شامل heading، paragraphs و در صورت نیاز list است.")}</> : <>{field("summary", "خلاصه", true)}{field("imageUrl", "آدرس تصویر (اختیاری)")}{field("projectType", "نوع پروژه")}{field("year", "سال")}{field("problem", "مسئله‌ها", true)}{field("objectives", "هدف‌ها", true)}{field("solution", "راهکارها", true)}{field("servicesDelivered", "شناسه خدمات", true)}{field("outcome", "نتیجه‌ها", true)}<label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={Boolean(draft.content.isDemonstration)} onChange={(event) => setField("isDemonstration", event.target.checked)} />نمونه نمایشی</label><label className="block text-sm font-semibold">دسته<select value={String(draft.content.categorySlug)} onChange={(event) => setField("categorySlug", event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 p-3"><option value="design-brand">برند و هویت</option><option value="print">چاپ</option><option value="web-digital">وب و دیجیتال</option><option value="business-systems">سیستم‌های کسب‌وکار</option></select></label><div className="grid grid-cols-2 gap-3"><label className="text-sm font-semibold">الگوی بصری<select value={String((draft.content.visual as Record<string, unknown>)?.pattern ?? 1)} onChange={(event) => setField("visual", { ...(draft.content.visual as object), pattern: Number(event.target.value) })} className="mt-2 w-full rounded-xl border p-3">{[1,2,3,4,5,6].map((n) => <option key={n}>{n}</option>)}</select></label><label className="text-sm font-semibold">رنگ<select value={String((draft.content.visual as Record<string, unknown>)?.tone ?? "navy")} onChange={(event) => setField("visual", { ...(draft.content.visual as object), tone: event.target.value })} className="mt-2 w-full rounded-xl border p-3">{["navy","blue","slate","teal"].map((tone) => <option key={tone}>{tone}</option>)}</select></label></div></>}
            </>}
            <label className="block text-sm font-semibold">اسلاگ<input required disabled={Boolean(selected)} placeholder="brand-identity-guide" value={draft.slug} onChange={(event) => { const slug = slugify(event.target.value); setDraft({ ...draft, slug, id: draft.kind === "faq" ? `faq-${slug}` : `${draft.kind}-${slug}` }); }} className="mt-2 w-full rounded-xl border border-slate-300 p-3 font-normal" /><span className="mt-1 block text-xs font-normal text-slate-500">فقط حروف کوچک لاتین، عدد و خط تیره؛ این بخش از نشانی صفحه است.</span></label>
          </>}
          <div className="grid grid-cols-2 gap-3"><label className="block text-sm font-semibold">ترتیب<input type="number" min="0" value={draft.sortOrder} onChange={(event) => setDraft({ ...draft, sortOrder: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-300 p-3 font-normal" /></label><label className="flex items-center gap-2 pt-7 text-sm font-semibold"><input type="checkbox" checked={draft.isPublished} onChange={(event) => setDraft({ ...draft, isPublished: event.target.checked })} />منتشر شود</label></div>
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-4"><p className="text-xs font-semibold text-blue-800">پیش‌نمایش</p>{typeof draft.content.imageUrl === "string" && draft.content.imageUrl && <img src={draft.content.imageUrl} alt="" className="mt-3 max-h-48 w-full rounded-xl object-cover" />}<h3 className="mt-2 font-bold">{String(draft.content.title ?? draft.content.question ?? draft.content.value ?? "عنوان محتوا")}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{String(draft.content.excerpt ?? draft.content.summary ?? draft.content.answer ?? "متن پیش‌نمایش در صفحه عمومی نمایش داده می‌شود.")}</p></div>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setDraft(null)} className="rounded-xl border px-4 py-2 text-sm">لغو</button><button disabled={busy} className="rounded-xl bg-blue-700 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? "در حال ذخیره…" : "ذخیره محتوا"}</button></div>
        </form>}
      </section>
    </div>
  </main>;
}
