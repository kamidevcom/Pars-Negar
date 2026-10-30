"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AdminAccessLoading, AdminHeader } from "./admin-header";
import AdminSelect from "./admin-select";
import { customerTypeLabels, customerTypeOptions, type CustomerType } from "@/lib/customer-types";

interface PrintCustomer {
  id: string;
  fullName: string;
  mobile: string;
  email: string | null;
  contactChannel: ContactChannel | null;
  customerType: CustomerType;
  companyName: string | null;
  address: string | null;
  notes: string | null;
  isActive: boolean;
}
interface CustomerDraft {
  fullName: string;
  mobile: string;
  email: string;
  customerType: CustomerType | "";
  contactChannel: ContactChannel | "";
  companyName: string;
  address: string;
  notes: string;
}

type ContactChannel = "phone" | "sms" | "telegram" | "eitaa" | "bale" | "instagram" | "whatsapp" | "email" | "other";
const contactChannelLabels: Record<ContactChannel, string> = { phone: "تماس", sms: "پیامک", telegram: "تلگرام", eitaa: "ایتا", bale: "بله", instagram: "اینستاگرام", whatsapp: "واتساپ", email: "ایمیل", other: "سایر" };
const blankDraft: CustomerDraft = { fullName: "", mobile: "", email: "", customerType: "", contactChannel: "", companyName: "", address: "", notes: "" };

export default function AdminCustomers() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [customers, setCustomers] = useState<PrintCustomer[]>([]);
  const [activeCount, setActiveCount] = useState(0);
  const [query, setQuery] = useState("");
  const [includeInactive, setIncludeInactive] = useState(false);
  const [draft, setDraft] = useState<CustomerDraft>(blankDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadCustomers = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (includeInactive) params.set("includeInactive", "1");
      const response = await fetch(`/api/admin/print-customers?${params}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "دریافت فهرست مشتریان انجام نشد.");
      setCustomers(result.customers);
      setActiveCount(result.activeCount);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "دریافت فهرست مشتریان انجام نشد.");
    } finally {
      setLoading(false);
    }
  }, [includeInactive, query]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/login", { cache: "no-store" }).then((response) => response.json()).then((result) => {
      if (active) setAuthenticated(Boolean(result.authenticated));
    }).catch(() => { if (active) setAuthenticated(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (authenticated) void loadCustomers(false);
  }, [authenticated, loadCustomers]);

  function startEdit(customer: PrintCustomer) {
    setDraft({
      fullName: customer.fullName,
      mobile: customer.mobile,
      email: customer.email ?? "",
      customerType: customer.customerType,
      contactChannel: customer.contactChannel ?? "",
      companyName: customer.companyName ?? "",
      address: customer.address ?? "",
      notes: customer.notes ?? "",
    });
    setEditingId(customer.id);
    setFormOpen(true);
    setNotice("");
  }

  function startCreate() {
    setDraft(blankDraft);
    setEditingId(null);
    setFormOpen(true);
    setError("");
    setNotice("");
  }

  async function saveCustomer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.customerType) { setError("انتخاب نوع مشتری الزامی است."); setNotice(""); return; }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/print-customers", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, ...(editingId ? { id: editingId, isActive: customers.find((customer) => customer.id === editingId)?.isActive ?? true } : {}) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "ذخیره مشتری انجام نشد.");
      setFormOpen(false);
      setNotice(editingId ? "اطلاعات مشتری به‌روز شد." : "مشتری جدید ثبت شد.");
      await loadCustomers();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "ذخیره مشتری انجام نشد.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(customer: PrintCustomer) {
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/print-customers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...customer, isActive: !customer.isActive }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "تغییر وضعیت مشتری انجام نشد.");
      setNotice(customer.isActive ? "مشتری غیرفعال شد؛ اطلاعات او حفظ شده است." : "مشتری دوباره فعال شد.");
      await loadCustomers();
    } catch (toggleError) {
      setError(toggleError instanceof Error ? toggleError.message : "تغییر وضعیت مشتری انجام نشد.");
    }
  }

  if (authenticated === null) return <AdminAccessLoading />;
  if (!authenticated) return <main className="grid min-h-screen place-items-center bg-slate-50 px-4" dir="rtl"><p className="rounded-2xl border bg-white p-6 text-sm text-slate-600">برای مدیریت مشتریان وارد پنل شوید.</p></main>;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <AdminHeader section="customers"><a href="/admin/orders" className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold hover:bg-slate-50">سفارش‌ها</a></AdminHeader>
      <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
        {error && <p role="alert">{error}</p>}
        {notice && <p role="status">{notice}</p>}
        <section className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">مشتریان فعال</p><p className="mt-2 text-3xl font-black text-blue-900">{activeCount.toLocaleString("fa-IR")}</p></div>
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"><div><p className="font-bold">مشتریان پارس نگار</p><p className="mt-1 text-sm text-slate-500">اطلاعات تماس و سوابق مشتری‌ها در این بخش نگهداری می‌شود.</p></div><button type="button" onClick={startCreate} className="shrink-0 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">ثبت مشتری</button></div>
        </section>

        {formOpen && <form onSubmit={saveCustomer} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between"><h2 className="font-bold">{editingId ? "ویرایش مشتری" : "ثبت مشتری جدید"}</h2><button type="button" onClick={() => setFormOpen(false)} className="rounded-lg border px-3 py-2 text-xs">بستن</button></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-sm font-semibold">نام و نام خانوادگی <span className="text-red-600" aria-hidden="true">*</span><input required minLength={2} maxLength={160} value={draft.fullName} onChange={(event) => setDraft({ ...draft, fullName: event.target.value })} className="mt-2 block w-full rounded-lg border p-3 font-normal" /></label>
            <label className="text-sm font-semibold">شماره موبایل <span className="text-red-600" aria-hidden="true">*</span><input required minLength={7} maxLength={32} dir="ltr" value={draft.mobile} onChange={(event) => setDraft({ ...draft, mobile: event.target.value })} className="mt-2 block w-full rounded-lg border p-3 text-left font-normal" /></label>
            <label className="text-sm font-semibold">نوع مشتری <span className="text-red-600" aria-hidden="true">*</span><AdminSelect required value={draft.customerType} onValueChange={(customerType) => setDraft({ ...draft, customerType: customerType as CustomerType | "" })} ariaLabel="نوع مشتری (اجباری)" placeholder="انتخاب نوع مشتری" className="mt-2">{customerTypeOptions.filter(({ value }) => !["normal", "student", "business"].includes(value) || value === draft.customerType).map(({ value, label }) => <option key={value} value={value}>{label}</option>)}</AdminSelect></label>
            <label className="text-sm font-semibold">راه ارتباطی ترجیحی<AdminSelect value={draft.contactChannel} onValueChange={(contactChannel) => setDraft({ ...draft, contactChannel: contactChannel as ContactChannel | "" })} ariaLabel="راه ارتباطی ترجیحی" placeholder="انتخاب راه ارتباطی" className="mt-2"><option value="">انتخاب نشده</option>{Object.entries(contactChannelLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</AdminSelect></label>
            <label className="text-sm font-semibold">ایمیل<input type="email" maxLength={254} dir="ltr" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} className="mt-2 block w-full rounded-lg border p-3 text-left font-normal" /></label>
            <label className="text-sm font-semibold">نام مجموعه<input maxLength={160} value={draft.companyName} onChange={(event) => setDraft({ ...draft, companyName: event.target.value })} className="mt-2 block w-full rounded-lg border p-3 font-normal" /></label>
            <label className="text-sm font-semibold">نشانی<input maxLength={1000} value={draft.address} onChange={(event) => setDraft({ ...draft, address: event.target.value })} className="mt-2 block w-full rounded-lg border p-3 font-normal" /></label>
            <label className="text-sm font-semibold sm:col-span-2 lg:col-span-3">یادداشت<textarea maxLength={2000} value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} className="mt-2 block w-full rounded-lg border p-3 font-normal" rows={3} /></label>
          </div>
          <button disabled={saving} className="rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? "در حال ذخیره…" : "ذخیره مشتری"}</button>
        </form>}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div><h2 className="font-bold">فهرست مشتریان</h2><p className="mt-1 text-xs text-slate-500">جست‌وجو بر اساس نام، موبایل یا نام مجموعه</p></div>
            <div className="flex flex-wrap items-center gap-3"><label className="flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" checked={includeInactive} onChange={(event) => setIncludeInactive(event.target.checked)} />نمایش غیرفعال‌ها</label><label><span className="sr-only">جست‌وجوی مشتری</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="جست‌وجو..." className="w-full rounded-lg border p-2.5 text-sm sm:w-64" /></label><button type="button" onClick={() => void loadCustomers()} disabled={loading} className="rounded-lg border px-3 py-2 text-xs">{loading ? "در حال دریافت…" : "تازه‌سازی"}</button></div>
          </div>
          {loading && customers.length === 0 ? <p role="status" className="p-8 text-center text-sm text-slate-500">در حال دریافت مشتریان…</p> : customers.length === 0 ? <p className="p-10 text-center text-sm text-slate-500">مشتری‌ای پیدا نشد. برای شروع، مشتری جدید ثبت کنید.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-right text-sm"><thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="px-4 py-3">نام مشتری</th><th className="px-4 py-3">نوع</th><th className="px-4 py-3">موبایل</th><th className="px-4 py-3">راه ارتباطی</th><th className="px-4 py-3">ایمیل / مجموعه</th><th className="px-4 py-3">وضعیت</th><th className="px-4 py-3">عملیات</th></tr></thead><tbody>{customers.map((customer) => <tr key={customer.id} className="border-t border-slate-100 hover:bg-slate-50"><td className="px-4 py-3 font-semibold">{customer.fullName}</td><td className="px-4 py-3">{customerTypeLabels[customer.customerType]}</td><td className="px-4 py-3" dir="ltr">{customer.mobile}</td><td className="px-4 py-3">{customer.contactChannel ? contactChannelLabels[customer.contactChannel] : "—"}</td><td className="px-4 py-3">{customer.email || customer.companyName || "—"}</td><td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs ${customer.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{customer.isActive ? "فعال" : "غیرفعال"}</span></td><td className="px-4 py-3"><div className="flex gap-2"><button type="button" onClick={() => startEdit(customer)} className="rounded-lg border px-3 py-2 text-xs">ویرایش</button><button type="button" onClick={() => void toggleActive(customer)} className="rounded-lg border px-3 py-2 text-xs">{customer.isActive ? "غیرفعال‌کردن" : "فعال‌کردن"}</button></div></td></tr>)}</tbody></table></div>}
        </section>
      </div>
    </main>
  );
}
