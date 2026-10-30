"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AdminAccessLoading, AdminHeader } from "./admin-header";

interface StaffMember { id: string; fullName: string; position: string | null; mobile: string | null; email: string | null; notes: string | null; isActive: boolean }
interface StaffDraft { fullName: string; position: string; mobile: string; email: string; notes: string }
const blankDraft: StaffDraft = { fullName: "", position: "", mobile: "", email: "", notes: "" };

export default function AdminPrintStaff() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [total, setTotal] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [query, setQuery] = useState("");
  const [includeInactive, setIncludeInactive] = useState(false);
  const [draft, setDraft] = useState<StaffDraft>(blankDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadStaff = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (includeInactive) params.set("includeInactive", "1");
      const response = await fetch(`/api/admin/print-staff?${params}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "دریافت کارکنان انجام نشد.");
      setStaff(result.staff); setTotal(result.total); setActiveCount(result.activeCount); setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "دریافت کارکنان انجام نشد.");
    } finally { setLoading(false); }
  }, [includeInactive, query]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/login", { cache: "no-store" }).then((response) => response.json()).then((result) => { if (active) setAuthenticated(Boolean(result.authenticated)); }).catch(() => { if (active) setAuthenticated(false); });
    return () => { active = false; };
  }, []);
  useEffect(() => { if (authenticated) void loadStaff(); }, [authenticated, loadStaff]);

  function startCreate() { setDraft(blankDraft); setEditingId(null); setFormOpen(true); setError(""); setNotice(""); }
  function startEdit(member: StaffMember) {
    setDraft({ fullName: member.fullName, position: member.position ?? "", mobile: member.mobile ?? "", email: member.email ?? "", notes: member.notes ?? "" });
    setEditingId(member.id); setFormOpen(true); setError(""); setNotice("");
  }

  async function saveStaff(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      const current = staff.find((item) => item.id === editingId);
      const response = await fetch("/api/admin/print-staff", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, ...(editingId ? { id: editingId, isActive: current?.isActive ?? true } : {}) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "ذخیره اطلاعات کارمند انجام نشد.");
      setNotice(editingId ? "اطلاعات کارمند به‌روز شد." : "کارمند به فهرست اضافه شد.");
      setFormOpen(false); await loadStaff();
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "ذخیره اطلاعات کارمند انجام نشد."); }
    finally { setSaving(false); }
  }

  async function toggleActive(member: StaffMember) {
    setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/print-staff", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...member, isActive: !member.isActive }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "تغییر وضعیت کارمند انجام نشد.");
      setNotice(member.isActive ? "کارمند غیرفعال شد؛ سابقه و تخصیص‌های قبلی حفظ شدند." : "کارمند دوباره فعال شد.");
      await loadStaff();
    } catch (toggleError) { setError(toggleError instanceof Error ? toggleError.message : "تغییر وضعیت کارمند انجام نشد."); }
  }

  if (authenticated === null) return <AdminAccessLoading />;
  if (!authenticated) return <main className="grid min-h-screen place-items-center bg-slate-50 px-4" dir="rtl"><p className="rounded-2xl border bg-white p-6 text-sm text-slate-600">برای مدیریت کارکنان وارد پنل شوید.</p></main>;

  return <main className="min-h-screen bg-slate-50 text-slate-900">
    <AdminHeader section="print-staff"><a href="/admin/print/orders" className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold hover:bg-slate-50">سفارش‌ها</a></AdminHeader>
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">کارکنان فعال</p><p className="mt-2 text-3xl font-black text-blue-900">{activeCount.toLocaleString("fa-IR")}</p></div>
        <div className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">کل فهرست</p><p className="mt-2 text-3xl font-black text-slate-800">{total.toLocaleString("fa-IR")}</p></div>
        <div className="flex items-center justify-between gap-4 rounded-2xl border bg-white p-5"><div><p className="font-bold">فهرست کارکنان</p><p className="mt-1 text-xs text-slate-500">حساب کاربری یا دسترسی ورود برای کارکنان ساخته نمی‌شود.</p></div><button type="button" onClick={startCreate} className="shrink-0 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white">افزودن کارمند</button></div>
      </section>
      {formOpen && <form onSubmit={saveStaff} className="space-y-4 rounded-2xl border bg-white p-5">
        <div className="flex items-center justify-between"><h2 className="font-bold">{editingId ? "ویرایش اطلاعات کارمند" : "افزودن کارمند"}</h2><button type="button" onClick={() => setFormOpen(false)} className="rounded-lg border px-3 py-2 text-xs">بستن</button></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm font-semibold">نام و نام خانوادگی<input required minLength={2} maxLength={160} value={draft.fullName} onChange={(event) => setDraft({ ...draft, fullName: event.target.value })} className="mt-2 block w-full rounded-lg border p-3 font-normal" /></label>
          <label className="text-sm font-semibold">سمت یا تخصص<input maxLength={120} value={draft.position} onChange={(event) => setDraft({ ...draft, position: event.target.value })} className="mt-2 block w-full rounded-lg border p-3 font-normal" /></label>
          <label className="text-sm font-semibold">موبایل<input maxLength={32} dir="ltr" value={draft.mobile} onChange={(event) => setDraft({ ...draft, mobile: event.target.value })} className="mt-2 block w-full rounded-lg border p-3 text-left font-normal" /></label>
          <label className="text-sm font-semibold">ایمیل<input type="email" maxLength={254} dir="ltr" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} className="mt-2 block w-full rounded-lg border p-3 text-left font-normal" /></label>
          <label className="text-sm font-semibold sm:col-span-2">یادداشت<textarea maxLength={1000} rows={2} value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} className="mt-2 block w-full rounded-lg border p-3 font-normal" /></label>
        </div>
        <button disabled={saving} className="rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? "در حال ذخیره…" : "ذخیره اطلاعات"}</button>
      </form>}
      <section className="overflow-hidden rounded-2xl border bg-white">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-bold">اعضای تیم</h2><p className="mt-1 text-xs text-slate-500">کارکنان فعال برای تخصیص مسئول سفارش در دسترس‌اند.</p></div><div className="flex flex-wrap items-center gap-3"><label className="flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" checked={includeInactive} onChange={(event) => setIncludeInactive(event.target.checked)} />نمایش غیرفعال‌ها</label><label><span className="sr-only">جست‌وجوی کارکنان</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="نام، سمت یا موبایل" className="w-full rounded-lg border p-2.5 text-sm sm:w-64" /></label><button type="button" onClick={() => void loadStaff()} disabled={loading} className="rounded-lg border px-3 py-2 text-xs">تازه‌سازی</button></div></div>
        {loading && !staff.length ? <p role="status" className="p-8 text-center text-sm text-slate-500">در حال دریافت فهرست…</p> : !staff.length ? <p className="p-10 text-center text-sm text-slate-500">کارمندی پیدا نشد. برای شروع، عضو جدید اضافه کنید.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-right text-sm"><thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="p-3">نام</th><th className="p-3">سمت / تخصص</th><th className="p-3">راه ارتباطی</th><th className="p-3">وضعیت</th><th className="p-3">عملیات</th></tr></thead><tbody>{staff.map((member) => <tr key={member.id} className="border-t hover:bg-slate-50"><td className="p-3 font-semibold">{member.fullName}</td><td className="p-3">{member.position || "—"}</td><td className="p-3">{member.mobile || member.email || "—"}</td><td className="p-3"><span className={`rounded-full px-2.5 py-1 text-xs ${member.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{member.isActive ? "فعال" : "غیرفعال"}</span></td><td className="p-3"><div className="flex gap-2"><button type="button" onClick={() => startEdit(member)} className="rounded-lg border px-3 py-2 text-xs">ویرایش</button><button type="button" onClick={() => void toggleActive(member)} className="rounded-lg border px-3 py-2 text-xs">{member.isActive ? "غیرفعال‌کردن" : "فعال‌کردن"}</button></div></td></tr>)}</tbody></table></div>}
      </section>
    </div>
  </main>;
}
