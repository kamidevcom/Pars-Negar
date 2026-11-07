"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Fragment } from "react";
import { AdminAccessLoading, AdminHeader } from "./admin-header";
import JalaliDatePicker from "./jalali-date-picker";
import AdminSelect from "./admin-select";
import MoneyInput from "./money-input";
import { MAX_ORDER_FILE_SIZE, ORDER_FILE_EXTENSIONS, orderFileExtension, sanitizeOrderFileName } from "@/lib/order-files";

type Status = "new" | "reviewing" | "in_progress" | "ready" | "delivered" | "on_hold" | "needs_revision" | "cancelled";
type Priority = "normal" | "urgent" | "very_urgent";
interface HistoryEvent { fromStatus: Status | null; toStatus: Status; note: string | null; createdAt: string }
type PaymentMethod = "cash" | "card" | "transfer" | "other" | "online";
type PaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "refunded";
interface Payment { id: string; amount: number | string; method: PaymentMethod; note: string | null; receivedAt: string; provider?: string | null; refId?: string | null }
interface OrderFile { id: string; originalName: string; contentType: string; sizeBytes: number | string; version: number; createdAt: string }
interface Order {
  id: string; orderNumber: number; customerId: string; customerName: string; mobile: string; serviceSlug: string; serviceTitle: string; assignedStaffId: string | null; assignedStaffName: string | null;
  unitPrice: number; discount: number; status: Status; priority: Priority; description: string | null;
  expectedAt: string | null; internalNote: string | null; history: HistoryEvent[]; payments: Payment[]; paidAmount: number | string; balance: number | string;
  paymentStatus?: PaymentStatus; source?: "admin" | "website";
}
interface CustomerOption { id: string; fullName: string; mobile: string }
interface StaffOption { id: string; fullName: string; position: string | null; isActive: boolean }
interface ServiceOption { slug: string; title: string; priceType: "fixed" | "from" | "quote"; priceAmount: number | string | null }
interface Draft { customerId: string; serviceSlug: string; assignedStaffId: string; unitPrice: string; discount: string; priority: Priority; description: string; internalNote: string; expectedAt: string }

const emptyDraft: Draft = { customerId: "", serviceSlug: "", assignedStaffId: "", unitPrice: "", discount: "0", priority: "normal", description: "", internalNote: "", expectedAt: "" };
const statusLabels: Record<Status, string> = { new: "جدید", reviewing: "در حال بررسی", in_progress: "در حال اجرا", ready: "آماده تحویل", delivered: "تحویل‌شده", on_hold: "متوقف", needs_revision: "نیازمند اصلاح", cancelled: "لغوشده" };
const priorities: Record<Priority, string> = { normal: "عادی", urgent: "فوری", very_urgent: "بسیار فوری" };
const paymentMethods: Record<PaymentMethod, string> = { cash: "نقدی", card: "کارت‌خوان", transfer: "کارت‌به‌کارت / واریز", other: "سایر", online: "آنلاین" };
const paymentStatusLabels: Record<PaymentStatus, string> = { unpaid: "پرداخت‌نشده", pending: "در انتظار پرداخت", paid: "پرداخت‌شده", failed: "ناموفق", refunded: "بازگشت‌شده" };
const transitions: Record<Status, Status[]> = {
  new: ["reviewing", "cancelled"], reviewing: ["in_progress", "on_hold", "cancelled"],
  in_progress: ["ready", "on_hold", "needs_revision", "cancelled"], ready: ["delivered", "needs_revision", "on_hold"],
  delivered: [], on_hold: ["reviewing", "in_progress", "cancelled"], needs_revision: ["in_progress", "on_hold", "cancelled"], cancelled: [],
};
const amount = (value: number) => `${Number(value).toLocaleString("fa-IR")} تومان`;
const date = (value: string | null) => value ? new Date(value).toLocaleDateString("fa-IR") : "تعیین نشده";
const fileSize = (value: number | string) => {
  const bytes = Number(value);
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} مگابایت` : `${Math.max(1, Math.round(bytes / 1024))} کیلوبایت`;
};

export default function AdminOrders() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<CustomerOption[]>([]);
  const [services, setServices] = useState<ServiceOption[]>([]);
  const [staff, setStaff] = useState<StaffOption[]>([]);
  const [counts, setCounts] = useState<Partial<Record<Status, number>>>({});
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [savingStatusId, setSavingStatusId] = useState<string | null>(null);
  const [paymentOrderId, setPaymentOrderId] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [paymentNote, setPaymentNote] = useState("");
  const [savingPayment, setSavingPayment] = useState(false);
  const [orderFiles, setOrderFiles] = useState<Record<string, OrderFile[]>>({});
  const [uploadingOrderId, setUploadingOrderId] = useState<string | null>(null);

  const loadOrders = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (statusFilter) params.set("status", statusFilter);
      const response = await fetch(`/api/admin/orders?${params}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "دریافت سفارش‌ها انجام نشد.");
      setOrders(result.orders); setCustomers(result.customers); setServices(result.services);
      setStaff(result.staff);
      setCounts(Object.fromEntries(result.counts.map((item: { status: Status; count: number }) => [item.status, item.count])));
      setError("");
    } catch (loadError) { setError(loadError instanceof Error ? loadError.message : "دریافت سفارش‌ها انجام نشد."); }
    finally { setLoading(false); }
  }, [query, statusFilter]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/login", { cache: "no-store" }).then((response) => response.json()).then((result) => { if (active) setAuthenticated(Boolean(result.authenticated)); }).catch(() => { if (active) setAuthenticated(false); });
    return () => { active = false; };
  }, []);
  useEffect(() => { if (authenticated) void loadOrders(false); }, [authenticated, loadOrders]);

  function selectService(slug: string) {
    const service = services.find((item) => item.slug === slug);
    setDraft({ ...draft, serviceSlug: slug, unitPrice: service?.priceType === "fixed" && service.priceAmount != null ? String(service.priceAmount) : "" });
  }

  function editOrder(order: Order) {
    setEditingId(order.id);
    setDraft({ customerId: order.customerId, serviceSlug: order.serviceSlug, assignedStaffId: order.assignedStaffId ?? "", unitPrice: String(order.unitPrice), discount: String(order.discount), priority: order.priority, description: order.description ?? "", internalNote: order.internalNote ?? "", expectedAt: order.expectedAt ? new Date(order.expectedAt).toISOString().slice(0, 10) : "" });
    setFormOpen(true); setError(""); setNotice("");
  }

  async function saveOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.customerId || !draft.serviceSlug) { setError("انتخاب مشتری و خدمت الزامی است."); setNotice(""); return; }
    setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/orders", { method: editingId ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...(editingId ? { action: "update", id: editingId } : {}), ...draft, unitPrice: Number(draft.unitPrice), discount: Number(draft.discount), expectedAt: draft.expectedAt ? new Date(`${draft.expectedAt}T12:00:00`).toISOString() : null }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || (editingId ? "ویرایش سفارش انجام نشد." : "ثبت سفارش انجام نشد."));
      setNotice(editingId ? "سفارش ویرایش شد." : `سفارش شمارهٔ ${Number(result.order.orderNumber).toLocaleString("fa-IR")} ثبت شد.`); setDraft(emptyDraft); setEditingId(null); setFormOpen(false); await loadOrders();
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "ذخیرهٔ سفارش انجام نشد."); }
    finally { setSaving(false); }
  }

  async function changeStatus(order: Order, toStatus: Status) {
    if (toStatus === order.status) return;
    setSavingStatusId(order.id);
    setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/orders", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: order.id, fromStatus: order.status, toStatus }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "تغییر وضعیت انجام نشد.");
      setNotice(`وضعیت سفارش به «${statusLabels[toStatus]}» تغییر کرد.`); await loadOrders();
    } catch (statusError) { setError(statusError instanceof Error ? statusError.message : "تغییر وضعیت انجام نشد."); }
    finally { setSavingStatusId(null); }
  }

  async function recordPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!paymentOrderId) return;
    setSavingPayment(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/payments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId: paymentOrderId, amount: Number(paymentAmount), method: paymentMethod, note: paymentNote }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "ثبت پرداخت انجام نشد.");
      setNotice("پرداخت ثبت شد."); setPaymentOrderId(null); setPaymentAmount(""); setPaymentNote("");
      await loadOrders();
    } catch (paymentError) { setError(paymentError instanceof Error ? paymentError.message : "ثبت پرداخت انجام نشد."); }
    finally { setSavingPayment(false); }
  }

  async function loadOrderFiles(orderId: string) {
    try {
      const response = await fetch(`/api/admin/order-files?orderId=${encodeURIComponent(orderId)}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "دریافت فایل‌ها انجام نشد.");
      setOrderFiles((current) => ({ ...current, [orderId]: result.files }));
    } catch (fileError) { setError(fileError instanceof Error ? fileError.message : "دریافت فایل‌ها انجام نشد."); }
  }

  async function toggleOrderDetails(orderId: string) {
    const closing = expandedId === orderId;
    setExpandedId(closing ? null : orderId);
    if (!closing) await loadOrderFiles(orderId);
  }

  async function uploadOrderFile(orderId: string, file: File) {
    const safeName = sanitizeOrderFileName(file.name);
    if (!ORDER_FILE_EXTENSIONS.has(orderFileExtension(safeName))) { setError("نوع فایل مجاز نیست. فرمت‌های PDF، AI، EPS، PSD، تصویر و ZIP پذیرفته می‌شوند."); return; }
    if (file.size <= 0 || file.size > MAX_ORDER_FILE_SIZE) { setError("حداکثر حجم هر فایل ۵۰ مگابایت است."); return; }
    setUploadingOrderId(orderId); setError(""); setNotice("");
    try {
      const { upload } = await import("@vercel/blob/client");
      const extension = orderFileExtension(safeName);
      await upload(`orders/${orderId}/${crypto.randomUUID()}.${extension}`, file, {
        access: "private",
        handleUploadUrl: "/api/admin/order-files",
        clientPayload: JSON.stringify({ orderId, originalName: safeName }),
      });
      setNotice(`فایل «${safeName}» بارگذاری شد.`);
      await new Promise((resolve) => setTimeout(resolve, 800));
      await loadOrderFiles(orderId);
    } catch (uploadError) { setError(uploadError instanceof Error ? uploadError.message : "بارگذاری فایل انجام نشد."); }
    finally { setUploadingOrderId(null); }
  }

  if (authenticated === null) return <AdminAccessLoading />;
  if (!authenticated) return <main className="grid min-h-screen place-items-center bg-slate-50 px-4" dir="rtl"><p className="rounded-2xl border bg-white p-6 text-sm text-slate-600">برای مدیریت سفارش‌ها وارد پنل شوید.</p></main>;

  return <main className="min-h-screen bg-slate-50 text-slate-900">
    <AdminHeader section="orders"><a href="/admin/customers" className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold hover:bg-slate-50">مشتریان</a></AdminHeader>
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
      {error && <p role="alert">{error}</p>}{notice && <p role="status">{notice}</p>}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border bg-white p-4"><p className="text-xs text-slate-500">همه سفارش‌ها</p><strong className="mt-2 block text-2xl">{Object.values(counts).reduce((sum, count) => sum + (count ?? 0), 0).toLocaleString("fa-IR")}</strong></div>
        {(["new", "in_progress", "ready"] as Status[]).map((status) => <button key={status} type="button" onClick={() => setStatusFilter(statusFilter === status ? "" : status)} className={`rounded-2xl border bg-white p-4 text-right ${statusFilter === status ? "border-blue-500 ring-2 ring-blue-100" : ""}`}><span className="block text-xs text-slate-500">{statusLabels[status]}</span><strong className="mt-2 block text-2xl">{(counts[status] ?? 0).toLocaleString("fa-IR")}</strong></button>)}
      </section>
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-white p-4"><div><h2 className="font-bold">مدیریت سفارش‌ها</h2><p className="mt-1 text-sm text-slate-500">خدمت و قیمت لحظهٔ ثبت در سفارش ذخیره می‌شوند.</p></div><div className="flex gap-2"><a href="/admin/staff" className="rounded-xl border px-4 py-2.5 text-sm font-semibold">مدیریت کارکنان</a><a href="/admin/orders/reports" className="rounded-xl border px-4 py-2.5 text-sm font-semibold">گزارش سفارش‌ها</a><button type="button" onClick={() => { const nextOpen = !formOpen; setFormOpen(nextOpen); setEditingId(null); setDraft(emptyDraft); setError(""); }} className="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white">{formOpen ? "بستن فرم" : "ثبت سفارش"}</button></div></section>
      {formOpen && <form onSubmit={saveOrder} className="space-y-4 rounded-2xl border bg-white p-5">
        <h2 className="font-bold">{editingId ? "ویرایش سفارش" : "سفارش جدید"}</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm font-semibold">مشتری<AdminSelect disabled={Boolean(editingId)} required searchable value={draft.customerId} onValueChange={(customerId) => setDraft({ ...draft, customerId })} placeholder="انتخاب مشتری" className="mt-2"><option value="">انتخاب مشتری</option>{customers.map((item) => <option key={item.id} value={item.id}>{item.fullName} · {item.mobile}</option>)}</AdminSelect></label>
          <label className="text-sm font-semibold">خدمت<AdminSelect disabled={Boolean(editingId)} required searchable value={draft.serviceSlug} onValueChange={selectService} placeholder="انتخاب خدمت فعال" className="mt-2"><option value="">انتخاب خدمت فعال</option>{services.map((item) => <option key={item.slug} value={item.slug}>{item.title}</option>)}</AdminSelect></label>
          <label className="text-sm font-semibold">مسئول اجرا<AdminSelect value={draft.assignedStaffId} onValueChange={(assignedStaffId) => setDraft({ ...draft, assignedStaffId })} placeholder="بدون تخصیص" className="mt-2"><option value="">بدون تخصیص</option>{staff.map((item) => <option key={item.id} value={item.id} disabled={!item.isActive && item.id !== draft.assignedStaffId}>{item.fullName}{item.position ? ` · ${item.position}` : ""}{!item.isActive ? " (غیرفعال)" : ""}</option>)}</AdminSelect>{staff.length === 0 && <small className="mt-1 block font-normal text-slate-500">ابتدا کارکنان را از بخش مدیریت کارکنان اضافه کنید.</small>}</label>
          <label className="text-sm font-semibold">مبلغ (تومان)<MoneyInput required min={0} value={draft.unitPrice} onChange={(unitPrice) => setDraft({ ...draft, unitPrice })} className="mt-2 block w-full rounded-lg border p-3 font-normal" /></label>
          <label className="text-sm font-semibold">تخفیف (تومان)<MoneyInput required min={0} value={draft.discount} onChange={(discount) => setDraft({ ...draft, discount })} className="mt-2 block w-full rounded-lg border p-3 font-normal" /></label>
          <label className="text-sm font-semibold">اولویت<AdminSelect value={draft.priority} onValueChange={(priority) => setDraft({ ...draft, priority: priority as Priority })} className="mt-2"><option value="normal">عادی</option><option value="urgent">فوری</option><option value="very_urgent">بسیار فوری</option></AdminSelect></label>
          <label className="text-sm font-semibold">موعد تحویل<JalaliDatePicker label="موعد تحویل" value={draft.expectedAt} onChange={(expectedAt) => setDraft({ ...draft, expectedAt })} className="mt-2" /></label>
          <label className="text-sm font-semibold sm:col-span-2 lg:col-span-3">شرح سفارش<textarea maxLength={2000} rows={3} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} className="mt-2 block w-full rounded-lg border p-3 font-normal" /></label>
          <label className="text-sm font-semibold sm:col-span-2 lg:col-span-3">یادداشت داخلی<textarea maxLength={2000} rows={2} value={draft.internalNote} onChange={(event) => setDraft({ ...draft, internalNote: event.target.value })} className="mt-2 block w-full rounded-lg border p-3 font-normal" /><small className="mt-1 block font-normal text-slate-500">این یادداشت فقط در پنل مدیریت نمایش داده می‌شود.</small></label>
        </div><button disabled={saving} className="rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? "در حال ذخیره…" : editingId ? "ذخیرهٔ تغییرات" : "ثبت سفارش"}</button>{editingId && <button type="button" onClick={() => { setEditingId(null); setDraft(emptyDraft); setFormOpen(false); }} className="mr-2 rounded-xl border px-5 py-2.5 text-sm">انصراف</button>}
      </form>}
      <section className="overflow-hidden rounded-2xl border bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4"><h2 className="font-bold">فهرست سفارش‌ها</h2><div className="flex gap-2"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="نام، موبایل، خدمت یا شماره" className="w-full rounded-lg border p-2.5 text-sm sm:w-72" /><button type="button" onClick={() => void loadOrders()} className="rounded-lg border px-3 py-2 text-xs">تازه‌سازی</button></div></div>
        {loading && !orders.length ? <p role="status" className="p-8 text-center text-sm text-slate-500">در حال دریافت سفارش‌ها…</p> : !orders.length ? <p className="p-10 text-center text-sm text-slate-500">سفارشی پیدا نشد. برای شروع، سفارش جدید ثبت کنید.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[1100px] text-right text-sm"><thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="p-3">شماره</th><th className="p-3">مشتری</th><th className="p-3">خدمت</th><th className="p-3">مسئول اجرا</th><th className="p-3">مبلغ نهایی</th><th className="p-3">اولویت / موعد</th><th className="p-3">وضعیت</th><th className="p-3">تاریخچه</th><th className="p-3">عملیات</th></tr></thead><tbody>{orders.map((order) => <Fragment key={order.id}><tr className="border-t hover:bg-slate-50"><td className="p-3 font-bold">#{Number(order.orderNumber).toLocaleString("fa-IR")}</td><td className="p-3">{order.customerName}<small className="block text-xs text-slate-500" dir="ltr">{order.mobile}</small></td><td className="p-3">{order.serviceTitle}</td><td className="p-3">{order.assignedStaffName || <span className="text-slate-400">تخصیص‌نیافته</span>}</td><td className="p-3">{amount(Number(order.unitPrice) - Number(order.discount))}</td><td className="p-3">{priorities[order.priority]}<small className="block text-xs text-slate-500">{date(order.expectedAt)}</small></td><td className="p-3"><AdminSelect ariaLabel={`وضعیت سفارش ${order.orderNumber}`} disabled={savingStatusId === order.id} value={order.status} onValueChange={(status) => void changeStatus(order, status as Status)} className="w-40"><option value={order.status}>{statusLabels[order.status]}</option>{transitions[order.status].map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}</AdminSelect></td><td className="p-3"><button type="button" onClick={() => void toggleOrderDetails(order.id)} className="rounded-lg border px-3 py-2 text-xs">{expandedId === order.id ? "بستن" : `تاریخچه (${order.history.length})`}</button></td><td className="p-3">{!['delivered', 'cancelled'].includes(order.status) && <button type="button" onClick={() => editOrder(order)} className="rounded-lg border px-3 py-2 text-xs">ویرایش</button>}</td></tr>{expandedId === order.id && <tr className="bg-slate-50"><td colSpan={9} className="space-y-4 p-4"><div className="grid gap-2 sm:grid-cols-3"><p className="text-xs text-slate-600">شرح: {order.description || "ثبت نشده"}</p><p className="text-xs text-slate-600">کل سفارش: {amount(Number(order.unitPrice) - Number(order.discount))}</p><p className="text-xs text-slate-600">دریافتی: {amount(Number(order.paidAmount))} · مانده: {amount(Number(order.balance))}</p></div><p className="text-xs text-slate-600">وضعیت پرداخت: {paymentStatusLabels[order.paymentStatus ?? "unpaid"]}{order.source === "website" ? " · منبع: وب‌سایت" : ""}</p><p className="text-xs text-slate-600">مسئول اجرا: {order.assignedStaffName || "تخصیص‌نیافته"}</p>{order.internalNote && <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs">یادداشت داخلی: {order.internalNote}</p>}<div className="grid gap-2 sm:grid-cols-2">{order.payments.map((payment) => <div key={payment.id} className="rounded-lg border bg-white p-3 text-xs"><strong>{amount(Number(payment.amount))}</strong><span className="mr-2">{paymentMethods[payment.method]}</span><span className="mr-2 text-slate-500">{date(payment.receivedAt)}</span>{payment.note && <p className="mt-1 text-slate-500">{payment.note}</p>}</div>)}</div>{Number(order.balance) > 0 && order.status !== "cancelled" && <form onSubmit={recordPayment} className="grid gap-3 rounded-xl border bg-white p-3 sm:grid-cols-2 lg:grid-cols-4"><label className="text-xs font-semibold">مبلغ دریافتی (تومان)<MoneyInput required min={1} max={Number(order.balance)} value={paymentOrderId === order.id ? paymentAmount : ""} onFocus={() => setPaymentOrderId(order.id)} onChange={(amount) => { setPaymentOrderId(order.id); setPaymentAmount(amount); }} className="mt-1 block w-full rounded-lg border p-2.5 font-normal" /></label><label className="text-xs font-semibold">روش پرداخت<AdminSelect value={paymentMethod} onValueChange={(method) => setPaymentMethod(method as PaymentMethod)} className="mt-1">{(["cash", "card", "transfer", "other"] as const).map((key) => <option key={key} value={key}>{paymentMethods[key]}</option>)}</AdminSelect></label><label className="text-xs font-semibold">یادداشت<input maxLength={500} value={paymentOrderId === order.id ? paymentNote : ""} onFocus={() => setPaymentOrderId(order.id)} onChange={(event) => { setPaymentOrderId(order.id); setPaymentNote(event.target.value); }} className="mt-1 block w-full rounded-lg border p-2.5 font-normal" /></label><button disabled={savingPayment} className="self-end rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50">{savingPayment ? "در حال ثبت…" : "ثبت پرداخت"}</button></form>}<section className="space-y-3 rounded-xl border bg-white p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-sm font-bold">فایل‌های سفارش</h3><p className="mt-1 text-xs text-slate-500">فایل‌ها خصوصی ذخیره می‌شوند؛ هر بارگذاری نسخهٔ جدیدی می‌سازد.</p></div><label className="cursor-pointer rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white">{uploadingOrderId === order.id ? "در حال بارگذاری…" : "افزودن فایل"}<input type="file" accept=".pdf,.ai,.eps,.psd,.png,.jpg,.jpeg,.webp,.tif,.tiff,.zip" disabled={uploadingOrderId === order.id} className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void uploadOrderFile(order.id, file); }} /></label></div>{orderFiles[order.id]?.length ? <ul className="divide-y">{orderFiles[order.id].map((file) => <li key={file.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"><div><a href={`/api/admin/order-files/${file.id}`} className="font-semibold text-blue-800 underline">{file.originalName}</a><span className="mr-2 text-slate-500">نسخه {Number(file.version).toLocaleString("fa-IR")} · {fileSize(file.sizeBytes)} · {date(file.createdAt)}</span></div><a href={`/api/admin/order-files/${file.id}`} className="rounded-lg border px-3 py-2">دریافت فایل</a></li>)}</ul> : <p className="text-xs text-slate-500">هنوز فایلی برای این سفارش ثبت نشده است.</p>}</section><ol className="grid gap-2 sm:grid-cols-2">{order.history.map((event, index) => <li key={`${event.createdAt}-${index}`} className="rounded-lg border bg-white p-3 text-xs"><strong>{statusLabels[event.toStatus]}</strong><span className="mr-2 text-slate-500">{date(event.createdAt)}</span>{event.note && <p className="mt-1">{event.note}</p>}</li>)}</ol></td></tr>}</Fragment>)}</tbody></table></div>}
      </section>
    </div>
  </main>;
}
